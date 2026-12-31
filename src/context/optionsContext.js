import React from "react";

const OptionsContext = React.createContext({
  showPrices: true,
  setShowPrices: () => {},
});

export default OptionsContext;
