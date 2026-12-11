import { useEffect, useState } from "react";
import {
  deleteCartItem,
  getCart,
  previewCart,
  updateQuantityCart,
} from "../../../services/client/cart.services";
import { Link, useNavigate } from "react-router-dom";
import { useDispatch, useSelector } from "react-redux";
import { notification } from "antd";

import "./Cart.scss";
import {
  deletedItem,
  setCart,
  updateQuantity,
} from "../../../actions/cartActions";

function Cart() {
  const [data, setData] = useState([]);

  const [summary, setSummary] = useState(null);
  const hasUnavailableItems = data.some((item) => item.isAvailable === false);

  const { isLoggedIn } = useSelector((state) => state.authReducer.client);
  const cartItems = useSelector((state) => state.cartReducer);
  const dispatch = useDispatch();
  const navigate = useNavigate();

  const updateCartData = (result) => {
    if (result.code === 200) {
      const items = result.data.items.map((item) => {
        let ram = "";
        let storage = "";
        let color = "";

        item.attributes?.forEach((v) => {
          const key = v.key?.toLowerCase();

          if (key === "ram") {
            ram = v.value;
          }

          if (key === "storage" || key === "ssd") {
            storage = v.value;
          }

          if (key === "color") {
            color = v.value;
          }
        });

        return {
          ...item,
          version: `${ram ? ram + "/" : ""}${storage || ""}`,
          color,
        };
      });

      setData(items);
      setSummary(result.data.summary);
    }
  };
  useEffect(() => {
    const fetchCart = async () => {
      try {
        let result;
        if (isLoggedIn) {
          result = await getCart();
        } else {
          result = await previewCart(cartItems);
        }
        if (result.code === 200) {
          updateCartData(result);
        }
      } catch (error) {
        console.log("FETCH CART ERROR:", error);
        setData([]);
        setSummary(null);
      }
    };

    fetchCart();
  }, [isLoggedIn, cartItems]);

  const formatPrice = (price) => {
    if (price === undefined || price === null) {
      return "Liên hệ";
    }
    return `${new Intl.NumberFormat("vi-VN").format(price)}đ`;
  };

  const handleQuantity = async (index, newQuantity) => {
    const item = data[index];
    try {
      if (!isLoggedIn) {
        dispatch(
          updateQuantity({
            productId: item.productId,
            variantId: item.variantId,
            quantity: newQuantity,
          }),
        );
        return;
      }
      const result = await updateQuantityCart(item.cartItemId, newQuantity);
      if (result.code === 200) {
        const cartResult = await getCart();
        if (cartResult.code === 200) {
          dispatch(setCart(cartResult.data.items));
          updateCartData(cartResult);
        }
      } else {
        notification.error({
          title: result.message,
        });
      }
    } catch (error) {
      console.log(error);
      notification.error({
        message: "Có lỗi xảy ra khi cập nhật số lượng!",
      });
    }
    // if (!isLoggedIn) {
    //   dispatch(
    //     updateQuantity({
    //       productId: item.productId,
    //       variantId: item.variantId,
    //       quantity: newQuantity,
    //     }),
    //   );
    // } else {
    //   const result = await updateQuantityCart(item.cartItemId, newQuantity);
    //   if (result.code === 200) {
    //     const cartResult = await getCart();
    //     if (cartResult.code === 200) {
    //       dispatch(setCart(cartResult.data.items));
    //       updateCartData(cartResult);
    //     }
    //   }
    // }
  };

  const handleUpQuantity = async (index) => {
    if (data[index].isAvailable === false) return;
    const currentQty = Number(data[index].quantity) || 1;
    if (currentQty < data[index].stock) {
      await handleQuantity(index, currentQty + 1);
    }
  };
  const handleDownQuantity = async (index) => {
    if (data[index].isAvailable === false) return;

    const currentQty = Number(data[index].quantity) || 1;
    if (currentQty > 1) {
      await handleQuantity(index, currentQty - 1);
    }
  };

  const handleChangeQuantity = (index, e) => {
    const value = e.target.value;

    setData((prev) =>
      prev.map((item, i) =>
        i === index ? { ...item, quantity: value } : item,
      ),
    );
  };

  const handleCommitQuantity = async (index) => {
    const item = data[index];
    let finalQty = Number(item.quantity);
    if (finalQty < 1) {
      notification.error({
        title: "Số lượng không hợp lệ!",
      });
      finalQty = 1;
    } else if (finalQty > item.stock) {
      notification.error({
        title: `Sản phẩm chỉ còn ${item.stock} sản phẩm trong kho!`,
      });
      finalQty = item.stock;
    }
    setData((prev) =>
      prev.map((el, i) => (i === index ? { ...el, quantity: finalQty } : el)),
    );

    await handleQuantity(index, finalQty);
  };

  const handleKeyDown = (index, e) => {
    if (e.key === "Enter") {
      e.target.blur();
    }
  };

  const handleDeleteItem = async (index) => {
    if (!isLoggedIn) {
      dispatch(
        deletedItem({
          productId: data[index].productId,
          variantId: data[index].variantId,
        }),
      );
      setData((prev) => prev.filter((_, i) => i !== index));
    } else {
      const result = await deleteCartItem(data[index].cartItemId);
      if (result.code === 200) {
        const cartResult = await getCart();

        if (cartResult.code === 200) {
          dispatch(setCart(cartResult.data.items));
          setData(cartResult.data.items);
          setSummary(cartResult.data.summary);
          updateCartData(cartResult);
        }
      }
    }
  };

  const handleSubmit = () => {
    if (!isLoggedIn) {
      navigate("/users/login");
      return;
    }

    if (hasUnavailableItems) {
      notification.error({
        title: "Không thể thanh toán! Vui lòng xoá sản phẩm ngừng kinh doanh",
      });
      return;
    }

    navigate("/checkout");
  };

  return (
    <>
      <div className="cart-page">
        <div className="cart-page__container">
          <div className="cart-page__breadcrumb">
            <Link to="/">Trang chủ</Link>
            <span>/</span>
            <span>Giỏ hàng</span>
          </div>

          {data.length > 0 ? (
            <>
              <div className="cart-page__main">
                <div className="cart-page__list">
                  {data.map((item, index) => (
                    <div
                      className={`cart-item ${
                        item.isAvailable === false
                          ? "cart-item--unavailable"
                          : ""
                      }`}
                      key={item._id}
                    >
                      <div className="cart-item__image">
                        <img src={item.thumbnail} alt="Ảnh sản phẩm" />
                      </div>

                      <div className="cart-item__content">
                        <div className="cart-item__name">
                          <a href="">{item.title}</a>
                          {item.version && (
                            <span className="version">{item.version}</span>
                          )}
                          {item.color && (
                            <span className="color">{item.color}</span>
                          )}
                        </div>

                        <div className="cart-item__block">
                          <div className="cart-item__price">
                            <span className="price-new">
                              {formatPrice(item.priceNew)}
                            </span>
                            <span className="price-old">
                              {formatPrice(item.price)}
                            </span>
                          </div>

                          <div className="cart-item__action">
                            <div className="change-quantity">
                              <span>
                                <button
                                  className="down-quantity"
                                  onClick={() => handleDownQuantity(index)}
                                >
                                  <i className="fa-solid fa-minus"></i>
                                </button>
                              </span>

                              <span>
                                <input
                                  type="number"
                                  className="quantity-input"
                                  value={item.quantity}
                                  onChange={(e) =>
                                    handleChangeQuantity(index, e)
                                  }
                                  onBlur={() => handleCommitQuantity(index)}
                                  onKeyDown={(e) => handleKeyDown(index, e)}
                                />
                              </span>
                              <span>
                                <button
                                  className="up-quantity"
                                  onClick={() => handleUpQuantity(index)}
                                >
                                  <i className="fa-solid fa-plus"></i>
                                </button>
                              </span>
                            </div>
                            <button
                              className="remove-item"
                              onClick={() => handleDeleteItem(index)}
                            >
                              <i className="fa-regular fa-trash-can"></i>
                            </button>
                          </div>
                        </div>
                      </div>
                    </div>
                  ))}
                </div>

                <div className="cart-page__summary">
                  <div className="cart-summary__header">Thông tin đơn hàng</div>

                  <div className="cart-summary__body">
                    <div className="cart-summary__row">
                      <span>
                        Tạm tính ({summary?.totalQuantity || 0} sản phẩm)
                      </span>
                      <span>{formatPrice(summary?.subtotal || 0)}</span>
                    </div>
                    <div className="cart-summary__row">
                      <span>Giảm giá trực tiếp</span>
                      <span>
                        - {formatPrice(summary?.productDiscount || 0)}
                      </span>
                    </div>

                    <div className="cart-summary__row cart-summary__row--total">
                      <span>Tổng tiền</span>
                      <span className="cart-summary__total">
                        {formatPrice(summary?.total || 0)}
                      </span>
                    </div>

                    <div className="cart-summary__row">
                      <span>Bạn đã tiết kiệm được</span>
                      <span>- {formatPrice(summary?.saving || 0)}</span>
                    </div>
                  </div>

                  <div className="cart-summary__footer">
                    <button
                      onClick={() => handleSubmit()}
                      className="btn-primary btn-block"
                    >
                      Thanh toán
                    </button>
                    <Link to="/" className="cart-summary__continue">
                      <i className="fa-solid fa-arrow-left"></i>
                      Tiếp tục mua sắm
                    </Link>
                  </div>
                </div>
              </div>
            </>
          ) : (
            <>
              <div className="cart-empty">
                <p>Giỏ hàng đang trống</p>
                <Link to="/">Tiếp tục mua sắm</Link>
              </div>
            </>
          )}
        </div>
      </div>
    </>
  );
}
export default Cart;
