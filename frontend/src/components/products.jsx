import ProductCategory from "./ProductCategory";

function Products({ products, addToCart }) {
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
