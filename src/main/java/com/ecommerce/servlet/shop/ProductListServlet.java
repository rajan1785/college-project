package com.ecommerce.servlet.shop;

import com.ecommerce.dao.ProductDAO;
import com.ecommerce.model.Product;
import com.ecommerce.util.JsonUtil;

import javax.servlet.annotation.WebServlet;
import javax.servlet.http.HttpServlet;
import javax.servlet.http.HttpServletRequest;
import javax.servlet.http.HttpServletResponse;
import java.io.IOException;
import java.util.HashMap;
import java.util.List;
import java.util.Map;

@WebServlet("/api/products")
public class ProductListServlet extends HttpServlet {

    private final ProductDAO productDAO = new ProductDAO();

    @Override
    protected void doGet(HttpServletRequest request, HttpServletResponse response) throws IOException {
        try {
            int page = 1;
            int size = 12;
            String sort = "newest";
            String category = request.getParameter("category");
            String search = request.getParameter("search");

            try {
                String pageParam = request.getParameter("page");
                if (pageParam != null) page = Integer.parseInt(pageParam);
            } catch (NumberFormatException ignored) {
            }

            try {
                String sizeParam = request.getParameter("size");
                if (sizeParam != null) size = Integer.parseInt(sizeParam);
            } catch (NumberFormatException ignored) {
            }

            String sortParam = request.getParameter("sort");
            if (sortParam != null && !sortParam.isEmpty()) {
                sort = sortParam;
            }

            List<Product> products = productDAO.findAll(page, size, sort, category, search, true);
            int total = productDAO.countAll(category, search, true);
            int totalPages = (int) Math.ceil((double) total / size);

            Map<String, Object> result = new HashMap<>();
            result.put("products", products);
            result.put("total", total);
            result.put("page", page);
            result.put("totalPages", totalPages);

            JsonUtil.sendJsonResponse(response, 200, result);
        } catch (Exception e) {
            e.printStackTrace();
            JsonUtil.sendError(response, 500, "An internal server error occurred.");
        }
    }
}
