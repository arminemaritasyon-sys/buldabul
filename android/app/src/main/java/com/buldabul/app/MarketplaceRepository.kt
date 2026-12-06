package com.buldabul.app

import android.content.Context
import kotlinx.coroutines.Dispatchers
import kotlinx.coroutines.withContext
import org.json.JSONArray
import org.json.JSONObject
import java.net.HttpURLConnection
import java.net.URL

data class MarketplaceProduct(
    val id: String,
    val name: String,
    val brand: String,
    val priceKurus: Int,
    val oldPriceKurus: Int?,
    val imageUrl: String,
    val imageUrls: List<String>,
    val sellerName: String,
    val sellerHandle: String,
    val sellerAvatar: String?,
    val verified: Boolean,
    val description: String,
    val categoryNames: List<String>,
    val stock: Int,
    val sizes: List<String>,
    val colors: List<MarketplaceColor>
)

data class MarketplaceColor(val id: String, val name: String, val hex: String)
data class MarketplaceVideo(val id: String, val videoUrl: String, val posterUrl: String, val creatorName: String, val handle: String, val caption: String, val product: MarketplaceProduct?)
data class MarketplaceCartItem(val product: MarketplaceProduct, val quantity: Int, val colorId: String?, val size: String?)
data class MarketplaceStore(val id: String, val name: String, val handle: String, val bio: String, val avatar: String, val cover: String, val verified: Boolean, val products: List<MarketplaceProduct>, val productCount: Int = products.size, val videoCount: Int = 0)

object MarketplaceRepository {
    const val BASE_URL = "https://buldabul-production.up.railway.app"

    suspend fun store(handle: String): MarketplaceStore = withContext(Dispatchers.IO) {
        val encoded = java.net.URLEncoder.encode(handle.trim(), "UTF-8")
        val json = request("$BASE_URL/api/public/store?handle=$encoded")
        val s = json.optJSONObject("store") ?: throw IllegalStateException("STORE_NOT_FOUND")
        val array = json.optJSONArray("products") ?: JSONArray()
        val products = buildList { for (i in 0 until array.length()) array.optJSONObject(i)?.let(::parseProduct)?.let(::add) }
        MarketplaceStore(s.optString("id"), s.optString("name"), s.optString("handle"), s.optString("bio"), s.optString("avatar"), s.optString("cover"), s.optBoolean("verified"), products, products.size, 0)
    }

    suspend fun stores(): List<MarketplaceStore> = withContext(Dispatchers.IO) {
        val json = request("$BASE_URL/api/seller-content?action=public&kind=stores")
        val array = json.optJSONArray("items") ?: JSONArray()
        buildList {
            for (i in 0 until array.length()) {
                val s = array.optJSONObject(i) ?: continue
                add(MarketplaceStore(
                    s.optString("id"), s.optString("name"), s.optString("handle"), s.optString("bio"),
                    s.optString("avatar_url"), s.optString("cover_url"), s.optBoolean("is_verified"),
                    emptyList(), s.optInt("product_count"), s.optInt("video_count")
                ))
            }
        }
    }

    suspend fun products(query: String = ""): List<MarketplaceProduct> = withContext(Dispatchers.IO) {
        val q = java.net.URLEncoder.encode(query.trim(), "UTF-8")
        val suffix = if (q.isEmpty()) "" else "&q=$q"
        val json = request("$BASE_URL/api/seller-content?action=public&kind=products$suffix")
        val array = json.optJSONArray("items") ?: JSONArray()
        buildList {
            for (i in 0 until array.length()) {
                val p = array.optJSONObject(i) ?: continue
                parseProduct(p)?.let(::add)
            }
        }
    }

    suspend fun videos(): List<MarketplaceVideo> = withContext(Dispatchers.IO) {
        val json = request("$BASE_URL/api/seller-content?action=public&kind=videos")
        val array = json.optJSONArray("items") ?: JSONArray()
        buildList {
            for (i in 0 until array.length()) {
                val v = array.optJSONObject(i) ?: continue
                val upload = v.optJSONObject("yukleme") ?: JSONObject()
                val videoId = upload.optString("dosyaId")
                if (videoId.isBlank()) continue
                val store = v.optJSONObject("store") ?: JSONObject()
                val cover = v.optJSONObject("kapak") ?: JSONObject()
                val coverId = cover.optString("dosyaId")
                val productJson = v.optJSONObject("product")
                if (productJson != null) productJson.put("store", store)
                add(MarketplaceVideo(
                    id = v.optString("id", videoId),
                    videoUrl = "$BASE_URL/api/seller-media?id=" + java.net.URLEncoder.encode(videoId, "UTF-8"),
                    posterUrl = if (coverId.isBlank()) "" else "$BASE_URL/api/seller-media?id=" + java.net.URLEncoder.encode(coverId, "UTF-8"),
                    creatorName = store.optString("name", "Buldabul mağazası"),
                    handle = store.optString("handle"),
                    caption = v.optString("aciklama"),
                    product = productJson?.let(::parseProduct)
                ))
            }
        }
    }

    suspend fun product(id: String): MarketplaceProduct? = withContext(Dispatchers.IO) {
        val encoded = java.net.URLEncoder.encode(id, "UTF-8")
        val json = request("$BASE_URL/api/seller-content?action=public&kind=product&id=$encoded")
        json.optJSONObject("item")?.let(::parseProduct)
    }

    suspend fun cart(context: Context): List<MarketplaceCartItem> = withContext(Dispatchers.IO) {
        val json = requestAuthenticated(context, "$BASE_URL/api/customer/cart")
        val array = json.optJSONArray("items") ?: JSONArray()
        buildList {
            for (i in 0 until array.length()) {
                val item = array.optJSONObject(i) ?: continue
                val product = parseProduct(item) ?: continue
                add(MarketplaceCartItem(product, item.optInt("quantity", 1), item.optString("colorId").takeIf { it.isNotBlank() && it != "null" }, item.optString("size").takeIf { it.isNotBlank() && it != "null" }))
            }
        }
    }

    suspend fun addCartItem(context: Context, productId: String, colorId: String?, size: String?, quantity: Int) = withContext(Dispatchers.IO) {
        requestAuthenticated(context, "$BASE_URL/api/customer/cart", JSONObject()
            .put("action", "add").put("productId", productId).put("colorId", colorId ?: "")
            .put("size", size ?: "").put("quantity", quantity))
    }

    suspend fun updateCartQuantity(context: Context, productId: String, colorId: String?, size: String?, quantity: Int) = withContext(Dispatchers.IO) {
        requestAuthenticated(context, "$BASE_URL/api/customer/cart", JSONObject()
            .put("action", "quantity").put("productId", productId).put("colorId", colorId ?: "")
            .put("size", size ?: "").put("quantity", quantity))
    }

    suspend fun removeCartItem(context: Context, productId: String, colorId: String?, size: String?) = withContext(Dispatchers.IO) {
        requestAuthenticated(context, "$BASE_URL/api/customer/cart", JSONObject()
            .put("action", "remove").put("productId", productId).put("colorId", colorId ?: "").put("size", size ?: ""))
    }

    suspend fun favorites(context: Context): List<MarketplaceProduct> = withContext(Dispatchers.IO) {
        val json = requestAuthenticated(context, "$BASE_URL/api/customer/favorites")
        val array = json.optJSONArray("items") ?: JSONArray()
        buildList { for (i in 0 until array.length()) array.optJSONObject(i)?.let(::parseProduct)?.let(::add) }
    }

    suspend fun toggleFavorite(context: Context, productId: String) = withContext(Dispatchers.IO) {
        requestAuthenticated(context, "$BASE_URL/api/customer/favorites", JSONObject().put("action", "toggle").put("productId", productId))
    }

    private fun requestAuthenticated(context: Context, address: String, body: JSONObject? = null): JSONObject {
        val token = NeonAuthRepository.token(context) ?: throw IllegalStateException("AUTH_REQUIRED")
        val connection = (URL(address).openConnection() as HttpURLConnection).apply {
            requestMethod = if (body == null) "GET" else "POST"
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

    private fun request(address: String): JSONObject {
        val connection = (URL(address).openConnection() as HttpURLConnection).apply {
            requestMethod = "GET"
            connectTimeout = 12000
            readTimeout = 18000
            setRequestProperty("Accept", "application/json")
            setRequestProperty("Cache-Control", "no-cache")
        }
        try {
            val status = connection.responseCode
            val stream = if (status in 200..299) connection.inputStream else connection.errorStream
            val body = stream?.bufferedReader(Charsets.UTF_8)?.use { it.readText() }.orEmpty()
            if (status !in 200..299) throw IllegalStateException("MARKETPLACE_HTTP_$status")
            return JSONObject(body)
        } finally {
            connection.disconnect()
        }
    }

    private fun parseProduct(p: JSONObject): MarketplaceProduct? {
        val id = p.optString("id").takeIf { it.isNotBlank() } ?: return null
        val store = p.optJSONObject("store") ?: JSONObject()
        val images = p.optJSONArray("gorseller") ?: JSONArray()
        val urls = buildList {
            for (i in 0 until images.length()) {
                val image = images.optJSONObject(i) ?: continue
                val mediaId = image.optString("id")
                if (mediaId.isNotBlank()) add("$BASE_URL/api/seller-media?id=" + java.net.URLEncoder.encode(mediaId, "UTF-8"))
            }
        }
        val stockJson = p.optJSONObject("stok") ?: JSONObject()
        val stock = when (stockJson.optString("tip")) {
            "tek" -> stockJson.optInt("adet", 0)
            "matris" -> {
                val cells = stockJson.optJSONObject("hucreler") ?: JSONObject()
                var total = 0
                val keys = cells.keys()
                while (keys.hasNext()) total += cells.optInt(keys.next(), 0)
                total
            }
            else -> 0
        }
        val categoryRoot = p.optJSONObject("kategori")?.optJSONArray("yol") ?: JSONArray()
        val categoryNames = buildList { for (i in 0 until categoryRoot.length()) categoryRoot.optJSONObject(i)?.optString("ad")?.takeIf { it.isNotBlank() }?.let(::add) }
        val sizesJson = p.optJSONArray("bedenler") ?: JSONArray()
        val sizes = buildList { for (i in 0 until sizesJson.length()) sizesJson.optString(i).takeIf(String::isNotBlank)?.let(::add) }
        val colorsJson = p.optJSONArray("renkler") ?: JSONArray()
        val colors = buildList {
            for (i in 0 until colorsJson.length()) {
                val c = colorsJson.optJSONObject(i) ?: continue
                add(MarketplaceColor(c.optString("id"), c.optString("ad"), c.optString("hex", "#777777")))
            }
        }
        return MarketplaceProduct(
            id = id,
            name = p.optString("ad", "Ürün"),
            brand = p.optString("marka").ifBlank { store.optString("name", "Buldabul") },
            priceKurus = p.optInt("fiyat", 0),
            oldPriceKurus = p.optInt("eskiFiyat").takeIf { it > 0 },
            imageUrl = urls.firstOrNull().orEmpty(),
            imageUrls = urls,
            sellerName = store.optString("name", "Satıcı mağazası"),
            sellerHandle = store.optString("handle"),
            sellerAvatar = store.optString("avatar").takeIf { it.isNotBlank() && it != "null" },
            verified = store.optBoolean("verified") || store.optBoolean("is_verified"),
            description = p.optString("aciklama"),
            categoryNames = categoryNames,
            stock = stock.coerceAtLeast(0),
            sizes = sizes,
            colors = colors
        )
    }
}
