import { render, screen, fireEvent } from "@testing-library/react";
import { MemoryRouter } from "react-router-dom";
import CarListingPage from "./CarListingPage";
import carService from "../services/carService";

jest.mock("../services/carService");

test("requests the next page when Next is clicked", async () => {
  carService.searchCars.mockResolvedValue({ cars: [], total: 30 });

  render(
    <MemoryRouter>
      <CarListingPage />
    </MemoryRouter>
  );

  expect(await screen.findByText("Page 1 of 3")).toBeInTheDocument();
  fireEvent.click(screen.getByRole("button", { name: "Next" }));

  expect(await screen.findByText("Page 2 of 3")).toBeInTheDocument();
  expect(carService.searchCars).toHaveBeenLastCalledWith(expect.any(Object), 2, 12);
});
