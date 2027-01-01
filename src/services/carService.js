import api from "./api";

// all the car-related REST calls, so components call these instead of hitting axios directly
const carService = {
  // GET /cars - every listing (used by the home page)
  getCars: async () => {
    const { data } = await api.get("/cars");
    return data;
  },

  // GET /cars?page=... - one page of matches, plus the total across all pages
  searchCars: async (filters = {}, page = 1, size = 12) => {
    const params = { page, size };
    if (filters.make) params.make = filters.make;
    if (filters.model) params.model_like = filters.model;
    if (filters.year) params.year = filters.year;
    if (filters.minPrice) params.min_price = filters.minPrice;
    if (filters.maxPrice) params.max_price = filters.maxPrice;

    const { data, headers } = await api.get("/cars", { params });
    return { cars: data, total: Number(headers["x-total-count"] ?? data.length) };
  },

  // GET /cars/:id - retrieve a single car's details
  getCarById: async (id) => {
    const { data } = await api.get(`/cars/${id}`);
    return data;
  },

  // POST /cars - create a new car listing
  createCar: async (carData) => {
    const { data } = await api.post("/cars", {
      ...carData,
      status: "Available",
      createdAt: new Date().toISOString().slice(0, 10),
    });
    return data;
  },

  // PUT /cars/:id - replace a car listing
  updateCar: async (id, carData) => {
    const { data } = await api.put(`/cars/${id}`, carData);
    return data;
  },

  // PATCH /cars/:id - partially update a car listing
  patchCar: async (id, partialData) => {
    const { data } = await api.patch(`/cars/${id}`, partialData);
    return data;
  },

  // DELETE /cars/:id - remove a car listing
  deleteCar: async (id) => {
    await api.delete(`/cars/${id}`);
    return true;
  },

  // GET /cars?sellerId=... - listings that belong to a given user
  getCarsBySeller: async (sellerId) => {
    const { data } = await api.get("/cars", { params: { sellerId } });
    return data;
  },
};

export default carService;
