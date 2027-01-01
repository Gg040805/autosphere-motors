import { render, screen } from "@testing-library/react";
import App from "./App";

// The default CRA "renders learn react link" test was boilerplate left over
// from create-react-app and didn't test anything about this project.
// This smoke test instead checks that the app shell (nav + home page)
// actually renders for AutoSphere Motors.
test("renders the AutoSphere Motors navbar and home page on load", () => {
  render(<App />);
  expect(screen.getAllByText(/autosphere motors/i).length).toBeGreaterThan(0);
});
