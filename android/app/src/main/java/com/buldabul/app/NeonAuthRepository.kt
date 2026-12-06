package com.buldabul.app

import android.content.Context
import java.net.CookieHandler
import java.net.CookieManager
import java.net.CookiePolicy
import java.net.HttpCookie
import java.net.HttpURLConnection
import java.net.URI
import java.net.URL
import org.json.JSONObject
import org.json.JSONArray

data class CustomerSession(val id: String, val name: String, val email: String)

object NeonAuthRepository {
    private const val API_BASE = "https://buldabul-production.up.railway.app"
    private const val AUTH_BASE = "https://ep-late-frog-bbyur7s2.neonauth.c-15.us-east-1.aws.neon.tech/neondb/auth"
    private const val PREFS = "buldabul_neon_auth"
    private const val COOKIE_KEY = "session_cookies"
    private val uri = URI(AUTH_BASE)
    private val cookieManager = CookieManager(null, CookiePolicy.ACCEPT_ALL)
    @Volatile private var initialized = false

    @Synchronized
    fun initialize(context: Context) {
        if (initialized) return
        val app = context.applicationContext
        val stored = app.getSharedPreferences(PREFS, Context.MODE_PRIVATE).getString(COOKIE_KEY, null)
        if (!stored.isNullOrBlank()) {
            try {
                val array = JSONArray(stored)
                for (i in 0 until array.length()) {
                    HttpCookie.parse(array.getString(i)).forEach { cookieManager.cookieStore.add(uri, it) }
                }
            } catch (_: Exception) { }
        }
        CookieHandler.setDefault(cookieManager)
        initialized = true
    }

    private fun saveCookies(context: Context) {
        val values = JSONArray()
        cookieManager.cookieStore.get(uri).forEach { values.put(it.toString()) }
        context.applicationContext.getSharedPreferences(PREFS, Context.MODE_PRIVATE)
            .edit().putString(COOKIE_KEY, values.toString()).apply()
    }

    private fun request(context: Context, path: String, body: JSONObject? = null): JSONObject {
        if (!initialized) initialize(context)
        val connection = (URL("$AUTH_BASE$path").openConnection() as HttpURLConnection).apply {
            requestMethod = if (body == null) "GET" else "POST"
            connectTimeout = 12000
            readTimeout = 18000
            setRequestProperty("Accept", "application/json")
            if (body != null) {
                doOutput = true
                setRequestProperty("Content-Type", "application/json")
            }
        }
        try {
            if (body != null) connection.outputStream.use { it.write(body.toString().toByteArray(Charsets.UTF_8)) }
            val status = connection.responseCode
            saveCookies(context)
            val stream = if (status in 200..299) connection.inputStream else connection.errorStream
            val text = stream?.bufferedReader(Charsets.UTF_8)?.use { it.readText() }.orEmpty()
            val json = if (text.isBlank()) JSONObject() else JSONObject(text)
            if (status !in 200..299 || json.has("error")) {
                val message = json.optString("message").ifBlank { json.optString("error").ifBlank { "AUTH_FAILED_$status" } }
                throw IllegalStateException(message)
            }
            return json
        } finally {
            connection.disconnect()
        }
    }

    fun signIn(context: Context, email: String, password: String): CustomerSession {
        val json = request(context, "/sign-in/email", JSONObject().put("email", email.trim()).put("password", password))
        return parseSession(json)
    }

    fun signUp(context: Context, name: String, email: String, password: String): CustomerSession {
        val json = request(context, "/sign-up/email", JSONObject().put("name", name.trim()).put("email", email.trim()).put("password", password))
        return parseSession(json)
    }

    fun verifyEmail(context: Context, email: String, otp: String) {
        request(context, "/email-otp/verify-email", JSONObject().put("email", email.trim()).put("otp", otp.trim()))
    }

    fun requestPasswordReset(context: Context, email: String) {
        request(context, "/email-otp/send-verification-otp", JSONObject().put("email", email.trim()).put("type", "forget-password"))
    }

    fun resetPasswordWithOtp(context: Context, email: String, otp: String, password: String) {
        request(context, "/email-otp/reset-password", JSONObject().put("email", email.trim()).put("otp", otp.trim()).put("password", password))
    }

    fun session(context: Context): CustomerSession? {
        return try { parseSession(request(context, "/get-session")) } catch (_: Exception) { null }
    }

    fun token(context: Context): String? {
        return try {
            val json = request(context, "/token")
            json.optString("token").ifBlank { json.optJSONObject("data")?.optString("token").orEmpty() }.takeIf { it.isNotBlank() }
        } catch (_: Exception) { null }
    }

    fun saveProfile(context: Context, name: String, phone: String) {
        val jwt = token(context) ?: throw IllegalStateException("AUTH_REQUIRED")
        val connection = (URL("$API_BASE/api/customer/profile").openConnection() as HttpURLConnection).apply {
            requestMethod = "POST"
            connectTimeout = 12000
            readTimeout = 18000
            doOutput = true
            setRequestProperty("Accept", "application/json")
            setRequestProperty("Authorization", "Bearer $jwt")
            setRequestProperty("Content-Type", "application/json")
        }
        try {
            val body = JSONObject().put("name", name).put("phone", phone)
            connection.outputStream.use { it.write(body.toString().toByteArray(Charsets.UTF_8)) }
            val status = connection.responseCode
            if (status !in 200..299) {
                val text = connection.errorStream?.bufferedReader(Charsets.UTF_8)?.use { it.readText() }.orEmpty()
                val error = try { JSONObject(text).optString("error") } catch (_: Exception) { "" }
                throw IllegalStateException(error.ifBlank { "PROFILE_SAVE_FAILED" })
            }
        } finally { connection.disconnect() }
    }

    fun signOut(context: Context) {
        try { request(context, "/sign-out", JSONObject()) } catch (_: Exception) { }
        cookieManager.cookieStore.removeAll()
        saveCookies(context)
    }

    private fun parseSession(json: JSONObject): CustomerSession {
        val user = json.optJSONObject("user") ?: json.optJSONObject("data")?.optJSONObject("user")
            ?: throw IllegalStateException("SESSION_NOT_FOUND")
        val id = user.optString("id")
        if (id.isBlank()) throw IllegalStateException("SESSION_NOT_FOUND")
        return CustomerSession(id, user.optString("name"), user.optString("email"))
    }
}
