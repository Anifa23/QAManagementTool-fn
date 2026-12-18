import { expect, it } from "vitest";
import { signUpSchema } from "./sign-up-schema";

const form = {
  name: " Eric ",
  email: " eric@growrwanda.com ",
  department: "ACCOUNTING",
  jobTitle: " Accountant ",
  password: " spaces are allowed ",
  repeated: " spaces are allowed ",
};

function problems(changes: object) {
  const { error } = signUpSchema.safeParse({ ...form, ...changes });
  return Object.fromEntries((error?.issues ?? []).map((i) => [i.path.join("."), i.message]));
}

it("tidies what was typed, but never changes the password", () => {
  expect(signUpSchema.parse(form)).toEqual({
    name: "Eric",
    email: "eric@growrwanda.com",
    department: "ACCOUNTING",
    jobTitle: "Accountant",
    password: " spaces are allowed ",
    repeated: " spaces are allowed ",
  });
});

it("says what to do about each field", () => {
  expect(
    problems({ name: " ", email: "eric@", department: "", jobTitle: "", password: "too short" }),
  ).toEqual({
    name: "Enter your name.",
    email: "Enter your full email address.",
    department: "Choose your department.",
    jobTitle: "Enter your job title.",
    password: "Use at least 10 characters.",
  });
  expect(problems({ repeated: "spaces are allowed" })).toEqual({
    repeated: "The two passwords don't match.",
  });
});
