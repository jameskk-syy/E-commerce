import { redirect } from "next/navigation";

// Adding a product now happens in a dialog on the products page.
// Old links and bookmarks to /admin/add-product open that dialog.
export default function AddProduct() {
  redirect("/admin/manage-products?add=1");
}
