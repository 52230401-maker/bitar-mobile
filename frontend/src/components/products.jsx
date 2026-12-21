import { products } from "../data/products";
import ProductCategory from "./ProductCategory";

function Products({ addToCart }) {
  return (
    <ProductCategory
      title="All products"
      description="Browse the full Bitar Mobile collection."
      products={products}
      onAddToCart={addToCart}
    />
  );
}

export default Products;
