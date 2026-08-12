import { Heart, ShoppingBag, Star } from "lucide-react";
import "./ProductCard.css";

function ProductCard({ product }) {

  return (
    <div className="product-card">

      <div className="product-image">

        {product.image}

        <button className="wishlist">
          <Heart size={18} />
        </button>

      </div>

      <div className="product-info">

        <span className="product-category">
          {product.category}
        </span>

        <h3>{product.name}</h3>

        <div className="product-rating">
          <Star size={15} fill="currentColor" />
          <span>{product.rating}</span>
        </div>

        <div className="product-bottom">

          <strong>{product.price}</strong>

          <button className="cart-btn">
            <ShoppingBag size={17} />
          </button>

        </div>

      </div>

    </div>
  );
}

export default ProductCard;