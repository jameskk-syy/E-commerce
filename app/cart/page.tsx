import React from "react";
import Container from "../components/Container";
import CartClient from "./CartClient";
import { getCurrentUser } from "@/actions/getCurrentUser";

export const dynamic = "force-dynamic";

const Cart = async () => {
  const currentUser = await getCurrentUser();

  return (
    <div className="bg-surface min-h-screen">
      <Container>
        <CartClient currentUser={currentUser!} />
      </Container>
    </div>
  );
};

export default Cart;
