export const initialState = {
  products: [],
  guards: [],
  sales: [],
  productsLoaded: false,
  guardsLoaded: false,
  salesLoaded: false,
  openPay: false,
  cart: {},
  search: "",
  cashierId: "",
  paymentMethod: "Tunai",
  discountType: "nominal",
  discountPercent: 0,
  discountNominal: 0,
  feedback: {
    open: false,
    title: "",
    status: "success",
    message: "",
    redirectTo: null,
  },
};

export function catalogReducer(state, action) {
  switch (action.type) {
    case "SET_PRODUCTS":
      return {
        ...state,
        products: action.payload,
        productsLoaded: true,
      };

    case "SET_GUARDS":
      return {
        ...state,
        guards: action.payload,
        guardsLoaded: true,
      };

    case "SET_SALES":
      return {
        ...state,
        sales: action.payload,
        salesLoaded: true,
      };

    case "SET_LOADING_PRODUCTS":
      return {
        ...state,
        productsLoaded: action.payload,
      };
    
    case "SET_LOADING_GUARDS":
      return {
        ...state,
        guardsLoaded: action.payload,
      };
    
    case "SET_LOADING_SALES":
      return {
        ...state,
        salesLoaded: action.payload,
      };

    case "OPEN_PAY":
      return {
        ...state,
        openPay: true,
      };

    case "CLOSE_PAY":
      return {
        ...state,
        openPay: false,
      };

    case "SET_CART":
      return {
        ...state,
        cart: action.payload,
      };

    case "RESET_CART":
      return {
        ...state,
        cart: {},
      };

    case "SET_SEARCH":
      return {
        ...state,
        search: action.payload
      };

    case "SET_CASHIER_ID":
      return {
        ...state,
        cashierId: action.payload
      };

    case "SET_PAYMENT_METHOD":
      return {
        ...state,
        paymentMethod: action.payload
      };

    case "SET_DISCOUNT_TYPE":
      return {
        ...state,
        discountType: action.payload
      };

    case "SET_DISCOUNT_PERCENT":
      return {
        ...state,
        discountPercent: action.payload
      };

    case "SET_DISCOUNT_NOMINAL":
      return {
        ...state,
        discountNominal: action.payload
      };

    case "SET_FEEDBACK":
      return {
        ...state,
        feedback: action.payload,
      };

    default: return state;
  }
}
