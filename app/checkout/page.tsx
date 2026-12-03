import React from "react";
import Container from "../components/Container";
import CheckoutClient from "./CheckoutClient";

export const dynamic = "force-dynamic";

const Checkout = () => {
  return (
    <div className="bg-surface min-h-screen pb-10">
      <Container>
        <CheckoutClient />
      </Container>
    </div>
  );
};

export default Checkout;
