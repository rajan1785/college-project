package com.ecommerce.servlet.cart;

import com.ecommerce.dao.CartDAO;
import com.ecommerce.dao.ProductDAO;
import com.ecommerce.model.CartItem;
import com.ecommerce.model.Product;
import com.ecommerce.model.User;
import com.ecommerce.util.JsonUtil;

import javax.servlet.annotation.WebServlet;
import javax.servlet.http.HttpServlet;
import javax.servlet.http.HttpServletRequest;
import javax.servlet.http.HttpServletResponse;
import javax.servlet.http.HttpSession;
import java.io.IOException;
import java.util.HashMap;
import java.util.List;
import java.util.Map;

@WebServlet("/api/cart")
public class CartServlet extends HttpServlet {

    private final CartDAO cartDAO = new CartDAO();
    private final ProductDAO productDAO = new ProductDAO();

    @Override
    protected void doGet(HttpServletRequest request, HttpServletResponse response) throws IOException {
        try {
            User user = (User) request.getSession().getAttribute("user");
            int userId = user.getId();

            List<CartItem> items = cartDAO.findByUserId(userId);
            double total = cartDAO.getCartTotal(userId);
            int count = cartDAO.getCartCount(userId);

            Map<String, Object> result = new HashMap<>();
            result.put("items", items);
            result.put("total", total);
            result.put("count", count);

            JsonUtil.sendJsonResponse(response, 200, result);
        } catch (Exception e) {
            e.printStackTrace();
            JsonUtil.sendError(response, 500, "An internal server error occurred.");
        }
    }

    @Override
    protected void doPost(HttpServletRequest request, HttpServletResponse response) throws IOException {
        try {
            User user = (User) request.getSession().getAttribute("user");
            int userId = user.getId();
            HttpSession session = request.getSession();

            Map<String, Object> body = JsonUtil.parseRequestBody(request);
            String action = (String) body.get("action");

            if (action == null || action.isEmpty()) {
                JsonUtil.sendError(response, 400, "Action is required.");
                return;
            }

            Map<String, Object> result = new HashMap<>();

            switch (action) {
                case "add": {
                    int productId = ((Number) body.get("productId")).intValue();
                    int quantity = body.get("quantity") != null ? ((Number) body.get("quantity")).intValue() : 1;

                    Product product = productDAO.findById(productId);
                    if (product == null) {
                        JsonUtil.sendError(response, 404, "Product not found.");
                        return;
                    }
                    if (product.getStock() <= 0) {
                        JsonUtil.sendError(response, 400, "Product is out of stock.");
                        return;
                    }

                    cartDAO.addItem(userId, productId, quantity);
                    int cartCount = cartDAO.getCartCount(userId);
                    session.setAttribute("cartCount", cartCount);

                    result.put("success", true);
                    result.put("message", "Item added to cart.");
                    result.put("cartCount", cartCount);
                    break;
                }
                case "update": {
                    int productId = ((Number) body.get("productId")).intValue();
                    int quantity = ((Number) body.get("quantity")).intValue();

                    if (quantity <= 0) {
                        cartDAO.removeItem(userId, productId);
                    } else {
                        cartDAO.updateQuantity(userId, productId, quantity);
                    }

                    int cartCount = cartDAO.getCartCount(userId);
                    session.setAttribute("cartCount", cartCount);

                    result.put("success", true);
                    result.put("message", "Cart updated.");
                    result.put("cartCount", cartCount);
                    break;
                }
                case "remove": {
                    int productId = ((Number) body.get("productId")).intValue();
                    cartDAO.removeItem(userId, productId);

                    int cartCount = cartDAO.getCartCount(userId);
                    session.setAttribute("cartCount", cartCount);

                    result.put("success", true);
                    result.put("message", "Item removed from cart.");
                    result.put("cartCount", cartCount);
                    break;
                }
                case "clear": {
                    cartDAO.clearCart(userId);
                    session.setAttribute("cartCount", 0);

                    result.put("success", true);
                    result.put("message", "Cart cleared.");
                    result.put("cartCount", 0);
                    break;
                }
                default:
                    JsonUtil.sendError(response, 400, "Invalid action: " + action);
                    return;
            }

            JsonUtil.sendJsonResponse(response, 200, result);
        } catch (Exception e) {
            e.printStackTrace();
            JsonUtil.sendError(response, 500, "An internal server error occurred.");
        }
    }
}
