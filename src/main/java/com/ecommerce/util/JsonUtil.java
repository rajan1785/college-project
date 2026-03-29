package com.ecommerce.util;

import com.google.gson.Gson;
import com.google.gson.GsonBuilder;
import com.google.gson.reflect.TypeToken;

import javax.servlet.http.HttpServletRequest;
import javax.servlet.http.HttpServletResponse;
import java.io.BufferedReader;
import java.io.IOException;
import java.io.PrintWriter;
import java.lang.reflect.Type;
import java.util.HashMap;
import java.util.Map;

public class JsonUtil {

    private static final Gson GSON = new GsonBuilder()
            .setDateFormat("yyyy-MM-dd'T'HH:mm:ss")
            .create();

    private JsonUtil() {
        // Utility class — prevent instantiation
    }

    /**
     * Serializes an object to its JSON representation.
     *
     * @param obj the object to serialize
     * @return JSON string
     */
    public static String toJson(Object obj) {
        return GSON.toJson(obj);
    }

    /**
     * Deserializes a JSON string into an object of the given class.
     *
     * @param json  the JSON string
     * @param clazz the target class
     * @param <T>   the target type
     * @return deserialized object
     */
    public static <T> T fromJson(String json, Class<T> clazz) {
        return GSON.fromJson(json, clazz);
    }

    /**
     * Sends a JSON response with the given HTTP status and data object.
     *
     * @param response the HttpServletResponse
     * @param status   the HTTP status code
     * @param data     the object to serialize as JSON
     * @throws IOException if writing to the response fails
     */
    public static void sendJsonResponse(HttpServletResponse response, int status, Object data) throws IOException {
        response.setContentType("application/json");
        response.setCharacterEncoding("UTF-8");
        response.setStatus(status);
        PrintWriter writer = response.getWriter();
        writer.write(GSON.toJson(data));
        writer.flush();
    }

    /**
     * Sends a JSON error response with the format {"error": "message"}.
     *
     * @param response the HttpServletResponse
     * @param status   the HTTP status code
     * @param message  the error message
     * @throws IOException if writing to the response fails
     */
    public static void sendError(HttpServletResponse response, int status, String message) throws IOException {
        Map<String, String> errorMap = new HashMap<>();
        errorMap.put("error", message);
        sendJsonResponse(response, status, errorMap);
    }

    /**
     * Reads the request body and parses it as a Map of String keys to Object values.
     *
     * @param request the HttpServletRequest
     * @return parsed map from the JSON body
     * @throws IOException if reading the request body fails
     */
    public static Map<String, Object> parseRequestBody(HttpServletRequest request) throws IOException {
        StringBuilder sb = new StringBuilder();
        try (BufferedReader reader = request.getReader()) {
            String line;
            while ((line = reader.readLine()) != null) {
                sb.append(line);
            }
        }
        Type type = new TypeToken<Map<String, Object>>() {}.getType();
        Map<String, Object> map = GSON.fromJson(sb.toString(), type);
        return map != null ? map : new HashMap<>();
    }
}
