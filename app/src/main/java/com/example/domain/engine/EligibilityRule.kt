package com.example.domain.engine

import org.json.JSONArray
import org.json.JSONObject

enum class RuleOperator(val wireName: String) {
    EQUALS("equals"),
    IN("in"),
    NOT_IN("not_in"),
    MIN("min"),
    MAX("max"),
    BETWEEN("between"),
    EXISTS("exists");

    companion object {
        fun fromWire(value: String): RuleOperator? =
            entries.firstOrNull { it.wireName.equals(value, ignoreCase = true) }
    }
}

sealed interface RuleValue {
    data class Text(val value: String) : RuleValue
    data class NumberVal(val value: Double) : RuleValue
    data class BoolVal(val value: Boolean) : RuleValue
    data class TextList(val values: List<String>) : RuleValue
    data class NumberRange(val min: Double, val max: Double) : RuleValue
}

sealed interface RuleNode {
    data class All(val rules: List<RuleNode>) : RuleNode
    data class AnyOf(val rules: List<RuleNode>) : RuleNode
    data class Condition(
        val field: String,
        val op: RuleOperator,
        val value: RuleValue,
        val labelEn: String = "",
        val labelHi: String = ""
    ) : RuleNode
}

/**
 * Pure JSON serializer/parser for structured eligibility rules stored in Firestore or edited in Admin Studio.
 */
object RuleJsonCodec {
    fun toJson(node: RuleNode): String = encodeNode(node).toString()

    fun fromJson(raw: String): RuleNode {
        val obj = JSONObject(raw)
        return decodeNode(obj)
    }

    private fun encodeNode(node: RuleNode): JSONObject = when (node) {
        is RuleNode.All -> JSONObject().apply {
            val arr = JSONArray()
            node.rules.forEach { arr.put(encodeNode(it)) }
            put("all", arr)
        }
        is RuleNode.AnyOf -> JSONObject().apply {
            val arr = JSONArray()
            node.rules.forEach { arr.put(encodeNode(it)) }
            put("any", arr)
        }
        is RuleNode.Condition -> JSONObject().apply {
            put("field", node.field)
            put("op", node.op.wireName)
            when (val v = node.value) {
                is RuleValue.Text -> put("value", v.value)
                is RuleValue.NumberVal -> put("value", v.value)
                is RuleValue.BoolVal -> put("value", v.value)
                is RuleValue.TextList -> put("value", JSONArray(v.values))
                is RuleValue.NumberRange -> put("value", JSONArray(listOf(v.min, v.max)))
            }
            if (node.labelEn.isNotBlank()) put("labelEn", node.labelEn)
            if (node.labelHi.isNotBlank()) put("labelHi", node.labelHi)
        }
    }

    private fun decodeNode(obj: JSONObject): RuleNode {
        if (obj.has("all")) {
            val arr = obj.getJSONArray("all")
            val children = (0 until arr.length()).map { decodeNode(arr.getJSONObject(it)) }
            return RuleNode.All(children)
        }
        if (obj.has("any")) {
            val arr = obj.getJSONArray("any")
            val children = (0 until arr.length()).map { decodeNode(arr.getJSONObject(it)) }
            return RuleNode.AnyOf(children)
        }
        val field = obj.getString("field")
        val op = RuleOperator.fromWire(obj.getString("op"))
            ?: throw IllegalArgumentException("Unknown rule operator: ${obj.optString("op")}")
        val rawVal = obj.get("value")
        val parsedValue: RuleValue = when (op) {
            RuleOperator.IN, RuleOperator.NOT_IN -> {
                val arr = rawVal as JSONArray
                RuleValue.TextList((0 until arr.length()).map { arr.getString(it) })
            }
            RuleOperator.BETWEEN -> {
                val arr = rawVal as JSONArray
                require(arr.length() == 2) { "BETWEEN requires [min, max]" }
                RuleValue.NumberRange(arr.getDouble(0), arr.getDouble(1))
            }
            RuleOperator.MIN, RuleOperator.MAX -> RuleValue.NumberVal((rawVal as Number).toDouble())
            RuleOperator.EXISTS -> RuleValue.BoolVal(rawVal as Boolean)
            RuleOperator.EQUALS -> when (rawVal) {
                is Boolean -> RuleValue.BoolVal(rawVal)
                is Number -> RuleValue.NumberVal(rawVal.toDouble())
                else -> RuleValue.Text(rawVal.toString())
            }
        }
        return RuleNode.Condition(
            field = field,
            op = op,
            value = parsedValue,
            labelEn = obj.optString("labelEn", ""),
            labelHi = obj.optString("labelHi", "")
        )
    }
}
