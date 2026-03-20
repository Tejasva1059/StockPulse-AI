"""
AI Engine Service - Generates AI insights using OpenAI or mock responses
"""
import os
import random
import logging
from typing import Dict, Optional

# Try to import OpenAI, but make it optional
try:
    from openai import OpenAI
    OPENAI_AVAILABLE = True
except ImportError:
    OPENAI_AVAILABLE = False
    OpenAI = None

from ..data.mock_data import get_random_ai_content

logger = logging.getLogger(__name__)


class AIEngine:
    """Service to generate AI-powered insights for stock signals"""

    def __init__(self):
        self.api_key = os.getenv("OPENAI_API_KEY")
        self.client = None
        self.use_mock = True

        if OPENAI_AVAILABLE and self.api_key:
            try:
                self.client = OpenAI(api_key=self.api_key)
                self.use_mock = False
                logger.info("OpenAI client initialized successfully")
            except Exception as e:
                logger.warning(f"Failed to initialize OpenAI client: {e}")
                self.use_mock = True
        elif not OPENAI_AVAILABLE:
            logger.info("OpenAI package not installed, using mock responses")

    def generate_insight(
        self,
        stock_name: str,
        stock_symbol: str,
        signal_type: str,
        price_change_percent: float,
        confidence: int,
    ) -> Dict:
        """Generate AI insight for a stock signal"""

        if self.use_mock:
            return self._generate_mock_insight(
                stock_name, signal_type, price_change_percent, confidence
            )

        try:
            return self._generate_openai_insight(
                stock_name, stock_symbol, signal_type, price_change_percent, confidence
            )
        except Exception as e:
            logger.error(f"OpenAI API error: {e}")
            return self._generate_mock_insight(
                stock_name, signal_type, price_change_percent, confidence
            )

    def _generate_openai_insight(
        self,
        stock_name: str,
        stock_symbol: str,
        signal_type: str,
        price_change_percent: float,
        confidence: int,
    ) -> Dict:
        """Generate insight using OpenAI API"""

        prompt = f"""You are an expert Indian stock market analyst. Generate a brief analysis for the following signal:

Stock: {stock_name} ({stock_symbol})
Signal Type: {signal_type}
Recent Price Change: {price_change_percent:+.2f}%
Confidence Score: {confidence}%

Provide:
1. AI Verdict (2-3 sentences, professional tone, explaining the signal's significance)
2. Simple Explanation (2-3 sentences in plain English for retail investors)
3. Suggested Action (one of: Buy, Watch, Hold, Avoid)

Format your response as:
VERDICT: [your verdict]
EXPLANATION: [your explanation]
ACTION: [your action]"""

        response = self.client.chat.completions.create(
            model="gpt-3.5-turbo",
            messages=[
                {
                    "role": "system",
                    "content": "You are a knowledgeable and helpful Indian stock market analyst. Be concise and actionable.",
                },
                {"role": "user", "content": prompt},
            ],
            max_tokens=300,
            temperature=0.7,
        )

        content = response.choices[0].message.content

        # Parse response
        verdict = ""
        explanation = ""
        action = "Watch"

        lines = content.split("\n")
        for line in lines:
            if line.startswith("VERDICT:"):
                verdict = line.replace("VERDICT:", "").strip()
            elif line.startswith("EXPLANATION:"):
                explanation = line.replace("EXPLANATION:", "").strip()
            elif line.startswith("ACTION:"):
                action = line.replace("ACTION:", "").strip()

        return {
            "verdict": verdict or "Analysis indicates potential opportunity. Monitor closely.",
            "explanation": explanation or "This signal suggests market interest in the stock.",
            "action": self._normalize_action(action),
        }

    def _generate_mock_insight(
        self,
        stock_name: str,
        signal_type: str,
        price_change_percent: float,
        confidence: int,
    ) -> Dict:
        """Generate mock AI insight"""

        verdict, explanation = get_random_ai_content(signal_type)

        # Determine action based on signal type and confidence
        if signal_type in ["Promoter/Insider Buying", "Earnings Beat", "Technical Breakout"]:
            if confidence >= 75:
                action = "Buy"
            elif confidence >= 50:
                action = "Watch"
            else:
                action = "Hold"
        elif signal_type == "Earnings Miss":
            if confidence >= 70:
                action = "Watch"
            else:
                action = "Avoid"
        else:
            action = "Watch" if confidence >= 60 else "Hold"

        # Customize verdict with stock name
        verdict = verdict.replace("Stock", stock_name).replace("Company", stock_name)

        return {
            "verdict": verdict,
            "explanation": explanation,
            "action": action,
        }

    def _normalize_action(self, action: str) -> str:
        """Normalize action string to valid enum value"""
        action_lower = action.lower().strip()
        if "buy" in action_lower:
            return "Buy"
        elif "avoid" in action_lower or "sell" in action_lower:
            return "Avoid"
        elif "hold" in action_lower:
            return "Hold"
        else:
            return "Watch"

    def generate_why_this_matters(
        self,
        stock_name: str,
        signal_types: list,
        confidence: int,
        historical_success_rate: str,
    ) -> str:
        """Generate 'Why This Matters' explanation"""

        if self.use_mock:
            return self._generate_mock_why_matters(
                stock_name, signal_types, confidence, historical_success_rate
            )

        try:
            prompt = f"""Explain in 2-3 simple sentences why this stock signal matters for a retail investor:

Stock: {stock_name}
Signals: {', '.join(signal_types)}
Confidence: {confidence}%
Historical Success Rate: {historical_success_rate}

Write in plain English, as if explaining to someone new to investing."""

            response = self.client.chat.completions.create(
                model="gpt-3.5-turbo",
                messages=[{"role": "user", "content": prompt}],
                max_tokens=150,
                temperature=0.7,
            )

            return response.choices[0].message.content.strip()

        except Exception as e:
            logger.error(f"OpenAI API error: {e}")
            return self._generate_mock_why_matters(
                stock_name, signal_types, confidence, historical_success_rate
            )

    def _generate_mock_why_matters(
        self,
        stock_name: str,
        signal_types: list,
        confidence: int,
        historical_success_rate: str,
    ) -> str:
        """Generate mock 'Why This Matters' content"""

        templates = [
            f"Multiple signals are aligning for {stock_name}, which often indicates a significant move is coming. With a {confidence}% confidence score and {historical_success_rate} historical success rate, this opportunity stands out from the noise.",
            f"When we see {len(signal_types)} signals converging like this for {stock_name}, it's worth paying attention. History shows similar patterns have worked {historical_success_rate} of the time.",
            f"This isn't just one indicator - it's {len(signal_types)} signals pointing in the same direction for {stock_name}. Combined with the {historical_success_rate} success rate, this is the kind of setup experienced traders watch for.",
            f"{stock_name} is showing unusual activity across multiple metrics. Our {confidence}% confidence score means most factors are favorable, and past patterns like this have succeeded {historical_success_rate} of the time.",
        ]

        return random.choice(templates)


# Singleton instance
ai_engine = AIEngine()
