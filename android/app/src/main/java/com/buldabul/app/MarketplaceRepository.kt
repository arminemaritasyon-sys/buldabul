package com.buldabul.app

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

object MarketplaceRepository {
    const val BASE_URL = "https://buldabul-production.up.railway.app"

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
