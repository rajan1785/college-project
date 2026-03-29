package com.ecommerce.servlet.superadmin;

import com.ecommerce.dao.SettingsDAO;
import com.ecommerce.util.JsonUtil;

import javax.servlet.annotation.WebServlet;
import javax.servlet.http.HttpServlet;
import javax.servlet.http.HttpServletRequest;
import javax.servlet.http.HttpServletResponse;
import java.io.IOException;
import java.util.HashMap;
import java.util.Map;

@WebServlet("/api/superadmin/settings")
public class SettingsServlet extends HttpServlet {

    private final SettingsDAO settingsDAO = new SettingsDAO();

    @Override
    protected void doGet(HttpServletRequest request, HttpServletResponse response) throws IOException {
        try {
            Map<String, String> settings = settingsDAO.getAll();

            Map<String, Object> result = new HashMap<>();
            result.put("settings", settings);

            JsonUtil.sendJsonResponse(response, 200, result);
        } catch (Exception e) {
            e.printStackTrace();
            JsonUtil.sendError(response, 500, "An internal server error occurred.");
        }
    }

    @Override
    @SuppressWarnings("unchecked")
    protected void doPut(HttpServletRequest request, HttpServletResponse response) throws IOException {
        try {
            Map<String, Object> body = JsonUtil.parseRequestBody(request);
            Map<String, Object> settings = (Map<String, Object>) body.get("settings");

            if (settings == null || settings.isEmpty()) {
                JsonUtil.sendError(response, 400, "Settings map is required.");
                return;
            }

            for (Map.Entry<String, Object> entry : settings.entrySet()) {
                settingsDAO.set(entry.getKey(), String.valueOf(entry.getValue()));
            }

            Map<String, String> updatedSettings = settingsDAO.getAll();

            Map<String, Object> result = new HashMap<>();
            result.put("success", true);
            result.put("message", "Settings updated successfully.");
            result.put("settings", updatedSettings);

            JsonUtil.sendJsonResponse(response, 200, result);
        } catch (Exception e) {
            e.printStackTrace();
            JsonUtil.sendError(response, 500, "An internal server error occurred.");
        }
    }
}
