import api from "./api";

const userService = {
  // GET /users/:id - retrieve profile information
  getProfile: async (id) => {
    const { data } = await api.get(`/users/${id}`);
    return data;
  },

  // PATCH /users/:id - the only supported way to edit a profile. PUT is
  // rejected server-side (405) because json-server treats it as a
  // full-record replace, which would risk dropping fields the client never
  // had in the first place (passwordHash is always stripped server-side
  // before a user object ever reaches the frontend). PATCH merges only the
  // given fields, and the server additionally strips anything outside
  // phone/location regardless of what's sent (see stripReadonlyProfileFields
  // in server/server.js) - name and email are account-sourced, not editable
  // here.
  patchProfile: async (id, partialData) => {
    const { data } = await api.patch(`/users/${id}`, partialData);
    localStorage.setItem("asm_user", JSON.stringify(data));
    return data;
  },
};

export default userService;
