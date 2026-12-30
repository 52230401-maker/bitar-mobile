import ProductCategory from "./ProductCategory";

function Smartphones({ products, addToCart }) {
  return (
    <ProductCategory
      title="Smartphones"
      description="Explore phones to keep you connected, wherever the day takes you."
      products={products.filter((product) => product.category === "Smartphones")}
      onAddToCart={addToCart}
    />
  );
}

export default Smartphones;
