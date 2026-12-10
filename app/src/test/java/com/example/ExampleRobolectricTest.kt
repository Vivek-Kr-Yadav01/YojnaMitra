package com.example

import android.content.Context
import androidx.test.core.app.ApplicationProvider
import com.example.domain.engine.RuleJsonCodec
import com.example.domain.engine.RuleNode
import com.example.domain.engine.RuleOperator
import com.example.domain.engine.RuleValue
import org.junit.Assert.assertEquals
import org.junit.Test
import org.junit.runner.RunWith
import org.robolectric.RobolectricTestRunner
import org.robolectric.annotation.Config

@RunWith(RobolectricTestRunner::class)
@Config(sdk = [36])
class ExampleRobolectricTest {

  @Test
  fun `read string from context`() {
    val context = ApplicationProvider.getApplicationContext<Context>()
    val appName = context.getString(R.string.app_name)
    assertEquals("YojanaMitra", appName)
  }

  @Test
  fun `RuleJsonCodec round trips nested all any and all operators`() {
    val original = RuleNode.All(
      listOf(
        RuleNode.Condition("gender", RuleOperator.EQUALS, RuleValue.Text("Female"), "Female applicant", "महिला आवेदक"),
        RuleNode.Condition("age", RuleOperator.BETWEEN, RuleValue.NumberRange(18.0, 40.0)),
        RuleNode.Condition("category", RuleOperator.IN, RuleValue.TextList(listOf("SC", "ST", "OBC"))),
        RuleNode.Condition("state", RuleOperator.NOT_IN, RuleValue.TextList(listOf("Goa"))),
        RuleNode.Condition("annual_income", RuleOperator.MAX, RuleValue.NumberVal(250_000.0)),
        RuleNode.Condition("last_exam_percent", RuleOperator.MIN, RuleValue.NumberVal(60.0)),
        RuleNode.Condition("district", RuleOperator.EXISTS, RuleValue.BoolVal(true)),
        RuleNode.AnyOf(
          listOf(
            RuleNode.Condition("bpl_card", RuleOperator.EQUALS, RuleValue.BoolVal(true)),
            RuleNode.Condition("minority_status", RuleOperator.EQUALS, RuleValue.BoolVal(true))
          )
        )
      )
    )

    val json = RuleJsonCodec.toJson(original)
    val decoded = RuleJsonCodec.fromJson(json)
    assertEquals(original, decoded)
  }
}
