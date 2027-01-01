import api from "./api";

const rejectWith401 = (config) => Promise.reject({ config, response: { status: 401, data: {} } });

beforeEach(() => localStorage.clear());

test("clears the session when a request with a token gets a 401", async () => {
  localStorage.setItem("asm_token", "stale");
  localStorage.setItem("asm_user", "{}");

  await expect(api.get("/cars", { adapter: rejectWith401 })).rejects.toThrow();

  expect(localStorage.getItem("asm_token")).toBeNull();
  expect(localStorage.getItem("asm_user")).toBeNull();
});

test("does not signal expiry for a failed login with no token", async () => {
  const listener = jest.fn();
  window.addEventListener("asm:session-expired", listener);

  await expect(api.post("/auth/login", {}, { adapter: rejectWith401 })).rejects.toThrow();

  expect(listener).not.toHaveBeenCalled();
  window.removeEventListener("asm:session-expired", listener);
});
