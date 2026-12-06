package com.buldabul.app

import android.content.Context
import java.net.HttpURLConnection
import java.net.URL
import org.json.JSONArray
import org.json.JSONObject

data class CustomerProfile(val id: String, val name: String, val email: String, val username: String, val avatar: String, val phone: String, val verified: Boolean)
data class CustomerVideoComment(val id: String, val body: String, val author: String, val avatar: String, val createdAt: String)
data class CustomerOrderItem(val title: String, val variant: String, val quantity: Int, val unitPrice: Double, val lineTotal: Double)
data class CustomerOrder(val id: String, val orderNumber: String, val status: String, val paymentStatus: String, val total: Double, val createdAt: String, val items: List<CustomerOrderItem>)

data class CustomerAddress(
    val id: String,
    val title: String,
    val recipientName: String,
    val phone: String,
    val city: String,
    val district: String,
    val neighborhood: String,
    val addressLine: String,
    val postalCode: String,
    val isDefault: Boolean
)

object CustomerAccountRepository {
    private const val API_BASE = "https://buldabul-production.up.railway.app"

    private fun request(context: Context, path: String, method: String = "GET", body: JSONObject? = null): JSONObject {
        val token = NeonAuthRepository.token(context) ?: throw IllegalStateException("AUTH_REQUIRED")
        val connection = (URL(API_BASE + path).openConnection() as HttpURLConnection).apply {
            requestMethod = method
            connectTimeout = 12000
            readTimeout = 18000
            setRequestProperty("Accept", "application/json")
            setRequestProperty("Authorization", "Bearer $token")
            if (body != null) {
                doOutput = true
                setRequestProperty("Content-Type", "application/json")
            }
        }
        try {
            if (body != null) connection.outputStream.use { it.write(body.toString().toByteArray(Charsets.UTF_8)) }
            val status = connection.responseCode
            val stream = if (status in 200..299) connection.inputStream else connection.errorStream
            val text = stream?.bufferedReader(Charsets.UTF_8)?.use { it.readText() }.orEmpty()
            val json = if (text.isBlank()) JSONObject() else JSONObject(text)
            if (status !in 200..299) throw IllegalStateException(json.optString("error").ifBlank { "API_HTTP_$status" })
            return json
        } finally { connection.disconnect() }
    }

    fun addresses(context: Context): List<CustomerAddress> {
        val json = request(context, "/api/customer/addresses")
        val rows = json.optJSONArray("items") ?: JSONArray()
        return buildList {
            for (i in 0 until rows.length()) {
                val row = rows.optJSONObject(i) ?: continue
                add(CustomerAddress(
                    row.optString("id"), row.optString("title", "Ev"), row.optString("recipient_name"), row.optString("phone"),
                    row.optString("city"), row.optString("district"), row.optString("neighborhood"),
                    row.optString("address_line"), row.optString("postal_code"), row.optBoolean("is_default")
                ))
            }
        }
    }

    fun saveAddress(context: Context, address: CustomerAddress): CustomerAddress {
        val body = JSONObject()
            .put("title", address.title)
            .put("recipientName", address.recipientName)
            .put("phone", address.phone)
            .put("city", address.city)
            .put("district", address.district)
            .put("neighborhood", address.neighborhood)
            .put("addressLine", address.addressLine)
            .put("postalCode", address.postalCode)
            .put("isDefault", address.isDefault)
        val json = request(context, "/api/customer/addresses", if (address.id.isBlank()) "POST" else "PATCH", if (address.id.isBlank()) body else body.put("id", address.id))
        val row = json.optJSONObject("item") ?: throw IllegalStateException("ADDRESS_SAVE_FAILED")
        return CustomerAddress(row.optString("id"), row.optString("title", "Ev"), row.optString("recipient_name"), row.optString("phone"), row.optString("city"), row.optString("district"), row.optString("neighborhood"), row.optString("address_line"), row.optString("postal_code"), row.optBoolean("is_default"))
    }

    private fun publicRequest(path: String): JSONObject {
        val connection = (URL(API_BASE + path).openConnection() as HttpURLConnection).apply {
            requestMethod = "GET"
            connectTimeout = 12000
            readTimeout = 18000
            setRequestProperty("Accept", "application/json")
        }
        try {
            val status = connection.responseCode
            val stream = if (status in 200..299) connection.inputStream else connection.errorStream
            val text = stream?.bufferedReader(Charsets.UTF_8)?.use { it.readText() }.orEmpty()
            if (status !in 200..299) throw IllegalStateException("API_HTTP_$status")
            return if (text.isBlank()) JSONObject() else JSONObject(text)
        } finally { connection.disconnect() }
    }

    fun profile(context: Context): CustomerProfile {
        val row = request(context, "/api/customer/profile").optJSONObject("profile") ?: JSONObject()
        return CustomerProfile(row.optString("id"), row.optString("name"), row.optString("email"), row.optString("username"), row.optString("avatar"), row.optString("phone"), row.optBoolean("verified"))
    }

    fun notificationPrefs(context: Context): JSONObject =
        request(context, "/api/customer/notification-preferences").optJSONObject("prefs") ?: JSONObject()

    fun updateNotificationPrefs(context: Context, values: JSONObject): JSONObject =
        request(context, "/api/customer/notification-preferences", "PUT", values).optJSONObject("prefs") ?: JSONObject()

    fun videoInteractions(context: Context, ids: List<String>): Map<String, JSONObject> {
        if (ids.isEmpty()) return emptyMap()
        val path = "/api/customer/video-interactions?videoIds=" + java.net.URLEncoder.encode(ids.joinToString(","), "UTF-8")
        val json = try { request(context, path) } catch (e: Exception) {
            if (e.message == "AUTH_REQUIRED" || e.message == "UNAUTHENTICATED") publicRequest(path) else throw e
        }
        val rows = json.optJSONArray("items") ?: JSONArray()
        return buildMap {
            for (i in 0 until rows.length()) {
                val row = rows.optJSONObject(i) ?: continue
                put(row.optString("videoId"), row)
            }
        }
    }

    fun videoComments(context: Context, videoId: String): List<CustomerVideoComment> {
        val path = "/api/customer/video-interactions?videoId=" + java.net.URLEncoder.encode(videoId, "UTF-8")
        val json = try { request(context, path) } catch (e: Exception) {
            if (e.message == "AUTH_REQUIRED" || e.message == "UNAUTHENTICATED") publicRequest(path) else throw e
        }
        val rows = json.optJSONArray("comments") ?: JSONArray()
        return buildList {
            for (i in 0 until rows.length()) {
                val row = rows.optJSONObject(i) ?: continue
                add(CustomerVideoComment(row.optString("id"), row.optString("body"), row.optString("display_name").ifBlank { row.optString("username", "Buldabul kullanıcısı") }, row.optString("avatar_url"), row.optString("created_at")))
            }
        }
    }

    fun updateVideoInteraction(context: Context, videoId: String, action: String, body: String = ""): JSONObject {
        val values = JSONObject().put("videoId", videoId).put("action", action)
        if (body.isNotBlank()) values.put("body", body)
        return request(context, "/api/customer/video-interactions", "POST", values)
    }

    fun orders(context: Context): List<CustomerOrder> {
        val json = request(context, "/api/customer/orders")
        val rows = json.optJSONArray("items") ?: JSONArray()
        return buildList {
            for (i in 0 until rows.length()) {
                val row = rows.optJSONObject(i) ?: continue
                val array = row.optJSONArray("items") ?: JSONArray()
                val orderItems = buildList {
                    for (j in 0 until array.length()) {
                        val item = array.optJSONObject(j) ?: continue
                        add(CustomerOrderItem(item.optString("product_title"), item.optString("variant_title"), item.optInt("quantity"), item.optDouble("unit_price"), item.optDouble("line_total")))
                    }
                }
                add(CustomerOrder(row.optString("id"), row.optString("order_number"), row.optString("status"), row.optString("payment_status"), row.optDouble("grand_total"), row.optString("created_at"), orderItems))
            }
        }
    }

    fun deleteAddress(context: Context, id: String) {
        request(context, "/api/customer/addresses?id=" + java.net.URLEncoder.encode(id, "UTF-8"), "DELETE")
    }
}
