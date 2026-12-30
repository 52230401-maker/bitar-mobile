import ProductCategory from "./ProductCategory";

function Airpods({ products, addToCart }) {
  return (
    <ProductCategory
      title="AirPods"
      description="Explore wireless audio for music, calls, and everything in between."
      products={products.filter((product) => product.category === "AirPods")}
      onAddToCart={addToCart}
    />
  );
}

export default Airpods;