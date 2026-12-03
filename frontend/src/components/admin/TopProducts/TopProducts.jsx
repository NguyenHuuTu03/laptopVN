import "./TopProducts.scss";

function TopProducts({ data = [] }) {
  return (
    <>
      <div className="top-products">
        {data.map((item, index) => (
          <div className="top-product__card" key={index}>
            <div className="product-card__image">
              <img src={item.thumbnail} alt={item.title} />
            </div>
            <div className="product-card__content">
              <span>{item.title}</span>
              <span>Đã bán: {item.sold}</span>
            </div>
          </div>
        ))}
      </div>
    </>
  );
}
export default TopProducts;
