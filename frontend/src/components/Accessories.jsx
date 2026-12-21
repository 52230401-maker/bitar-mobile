import ProductCategory from "./ProductCategory";
import { products } from "../data/products";

function Accessories({ addToCart }) {
  return (
    <ProductCategory
      title="Accessories"
      description="Find the useful extras that make your devices work even better for you."
      products={products.filter((product) => product.category === "Accessories")}
      onAddToCart={addToCart}
    />
  );
}

export default Accessories;