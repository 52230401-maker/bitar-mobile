import ProductCategory from "./ProductCategory";

function SmartWatches({ products, addToCart }) {
  return (
    <ProductCategory
      title="Smartwatches"
      description="Discover wearable technology designed to fit your everyday routine."
      products={products.filter((product) => product.category === "Smartwatches")}
      onAddToCart={addToCart}
    />
  );
}

export default SmartWatches;