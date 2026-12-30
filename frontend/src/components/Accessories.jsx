import ProductCategory from "./ProductCategory";

function Accessories({ products, addToCart }) {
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