import {
  validateName,
  validateEmail,
  validatePassword,
  validateConfirmPassword,
  validatePhone,
  validateYear,
  validatePrice,
  validateMileage,
  validateImageUrl,
  validateMinMaxPrice,
} from "./validators";

describe("validateName", () => {
  it("rejects empty names", () => {
    expect(validateName("")).toMatch(/required/i);
  });
  it("rejects names with digits", () => {
    expect(validateName("D3nnis")).toMatch(/letters/i);
  });
  it("accepts a normal name", () => {
    expect(validateName("Dennis Lim")).toBe("");
  });
});

describe("validateEmail", () => {
  it("rejects missing @", () => {
    expect(validateEmail("dennis.example.com")).toMatch(/valid email/i);
  });
  it("accepts a valid email", () => {
    expect(validateEmail("dennis@example.com")).toBe("");
  });
});

describe("validatePassword", () => {
  it("rejects short passwords", () => {
    expect(validatePassword("ab1")).toMatch(/6 characters/i);
  });
  it("rejects passwords without a number", () => {
    expect(validatePassword("abcdef")).toMatch(/letter and one number/i);
  });
  it("accepts a valid password", () => {
    expect(validatePassword("password123")).toBe("");
  });
});

describe("validateConfirmPassword", () => {
  it("flags mismatched passwords", () => {
    expect(validateConfirmPassword("password123", "password124")).toMatch(/do not match/i);
  });
  it("passes when they match", () => {
    expect(validateConfirmPassword("password123", "password123")).toBe("");
  });
});

describe("validatePhone", () => {
  it("is optional", () => {
    expect(validatePhone("")).toBe("");
  });
  it("accepts a Malaysian mobile format", () => {
    expect(validatePhone("012-345 6789")).toBe("");
  });
  it("rejects obviously invalid phone numbers", () => {
    expect(validatePhone("abcd")).toMatch(/valid phone/i);
  });
});

describe("validateYear", () => {
  it("rejects years before 1980", () => {
    expect(validateYear(1975)).toMatch(/between 1980/i);
  });
  it("rejects years in the future", () => {
    expect(validateYear(new Date().getFullYear() + 5)).toMatch(/between 1980/i);
  });
  it("accepts a valid year", () => {
    expect(validateYear(2021)).toBe("");
  });
});

describe("validatePrice", () => {
  it("rejects zero or negative price", () => {
    expect(validatePrice(0)).toMatch(/greater than 0/i);
  });
  it("accepts a valid price", () => {
    expect(validatePrice(50000)).toBe("");
  });
});

describe("validateMileage", () => {
  it("rejects negative mileage", () => {
    expect(validateMileage(-1)).toMatch(/negative/i);
  });
  it("accepts zero mileage", () => {
    expect(validateMileage(0)).toBe("");
  });
});

describe("validateImageUrl", () => {
  it("is optional", () => {
    expect(validateImageUrl("")).toBe("");
  });
  it("accepts a valid http(s) URL", () => {
    expect(validateImageUrl("https://example.com/car.jpg")).toBe("");
  });
  it("rejects a malformed URL", () => {
    expect(validateImageUrl("not a url")).toMatch(/valid image url/i);
  });
});

describe("validateMinMaxPrice", () => {
  it("flags min greater than max", () => {
    expect(validateMinMaxPrice("100000", "50000")).toMatch(/cannot be greater/i);
  });
  it("passes when min is less than max", () => {
    expect(validateMinMaxPrice("50000", "100000")).toBe("");
  });
  it("passes when either is empty", () => {
    expect(validateMinMaxPrice("", "100000")).toBe("");
  });
});
