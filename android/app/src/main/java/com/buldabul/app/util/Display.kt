package com.buldabul.app.util

private val generatedHandle = Regex("^satici-[a-f0-9]{6,}$", RegexOption.IGNORE_CASE)
private val uuid = Regex("^[0-9a-f]{8}-[0-9a-f]{4}-[1-8][0-9a-f]{3}-[89ab][0-9a-f]{3}-[0-9a-f]{12}$", RegexOption.IGNORE_CASE)

fun displayStoreName(storeName: String?, firstName: String? = null, lastName: String? = null): String {
    val name = storeName.orEmpty().trim()
    val person = listOf(firstName.orEmpty().trim(), lastName.orEmpty().trim()).filter { it.isNotBlank() }.joinToString(" ")
    val cleaned = name.removePrefix("Mağaza ").trim()
    return when {
        cleaned.isBlank() -> person.ifBlank { "Buldabul mağazası" }
        person.isNotBlank() && cleaned.equals(person, true) -> person
        else -> cleaned
    }
}

fun displayHandle(handle: String?): String? {
    val value = handle.orEmpty().trim().removePrefix("@")
    if (value.isBlank() || generatedHandle.matches(value)) return null
    return "@$value"
}

fun formatProductCode(code: String?): String? {
    val value = code.orEmpty().trim()
    if (value.isBlank() || uuid.matches(value)) return null
    return value.takeLast(12)
}

fun distinctDisplayLines(vararg values: String?): List<String> =
    values.mapNotNull { it?.trim()?.takeIf(String::isNotBlank) }.distinctBy { it.lowercase() }
