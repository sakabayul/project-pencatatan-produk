export const initialState = {
  guards: [],
  loading: false,
  open: false,
  openConfirm: false,
  selected: null,
  search: "",
  feedback: {
    open: false,
    title: "",
    status: "success",
    message: "",
    redirectTo: null,
  },
};

export function guardsReducer(state, action) {
  switch (action.type) {
    case "SET_LOADING":
      return {
        ...state,
        loading: action.payload,
      };

    case "SET_GUARDS":
      return {
        ...state,
        guards: action.payload,
        loading: true,
      };

    case "OPEN_MODAL":
      return {
        ...state,
        open: true,
        selected: action.payload || null,
      };

    case "CLOSE_MODAL":
      return {
        ...state,
        open: false,
      };

    case "SET_SEARCH":
      return {
        ...state,
        search: action.payload
      };

    case "SET_FEEDBACK":
      return {
        ...state,
        feedback: action.payload,
      };

    case "OPEN_CONFIRM":
      return {
        ...state,
        openConfirm: true,
      };

    case "CLOSE_CONFIRM":
      return {
        ...state,
        openConfirm: false,
      };

    default: return state;
  }
}
