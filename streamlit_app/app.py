import streamlit as st
import random
import time
import requests
import os

st.set_page_config(page_title="Demo App", page_icon="🎲", layout="centered")

st.title("Demo App")
st.caption("Dice Roller & Weather")

DICE_SYMBOLS = {1: "⚀", 2: "⚁", 3: "⚂", 4: "⚃", 5: "⚄", 6: "⚅"}


# ── DICE ROLLER ──────────────────────────────────────────────────────────────
st.markdown("---")
st.header("🎲 Dice Roller")

if "die1" not in st.session_state:
    st.session_state.die1 = None
    st.session_state.die2 = None


def do_roll():
    placeholder = st.empty()
    for _ in range(10):
        r1 = random.randint(1, 6)
        r2 = random.randint(1, 6)
        placeholder.markdown(
            f"<h1 style='text-align:center; letter-spacing: 1rem'>"
            f"{DICE_SYMBOLS[r1]} {DICE_SYMBOLS[r2]}</h1>",
            unsafe_allow_html=True,
        )
        time.sleep(0.10)
    st.session_state.die1 = r1
    st.session_state.die2 = r2
    placeholder.empty()


col_a, col_b = st.columns(2)
if col_a.button("🎲 Roll Dice", use_container_width=True):
    do_roll()

if col_b.button(
    "🔄 Roll Again",
    use_container_width=True,
    disabled=st.session_state.die1 is None,
):
    do_roll()

if st.session_state.die1 is not None:
    d1, d2 = st.session_state.die1, st.session_state.die2
    st.markdown(
        f"<h2 style='text-align:center; letter-spacing: 1rem; margin: 12px 0'>"
        f"{DICE_SYMBOLS[d1]} {DICE_SYMBOLS[d2]}</h2>",
        unsafe_allow_html=True,
    )
    c1, c2, c3 = st.columns(3)
    c1.metric("Die 1", d1)
    c2.metric("Die 2", d2)
    c3.metric("Sum", d1 + d2)


# ── WEATHER ──────────────────────────────────────────────────────────────────
st.markdown("---")
st.header("🌡️ Weather")

city_input = st.text_input("City name", placeholder="e.g. London, Paris, Tokyo")

fetch_clicked = st.button("Get Temperature", disabled=not city_input.strip())

if fetch_clicked:
    api_key = os.environ.get("OPENWEATHER_API_KEY", "")
    if not api_key:
        st.error(
            "API key not set. Add `OPENWEATHER_API_KEY` to your environment or "
            "Streamlit secrets (key: `OPENWEATHER_API_KEY`)."
        )
    else:
        with st.spinner(f"Fetching weather for {city_input.strip()}..."):
            try:
                resp = requests.get(
                    "https://api.openweathermap.org/data/2.5/weather",
                    params={
                        "q": city_input.strip(),
                        "appid": api_key,
                        "units": "metric",
                    },
                    timeout=10,
                )
                if resp.status_code == 200:
                    data = resp.json()
                    name = data["name"]
                    country = data["sys"]["country"]
                    temp = round(data["main"]["temp"], 1)
                    feels = round(data["main"]["feels_like"], 1)
                    humidity = data["main"]["humidity"]
                    desc = data["weather"][0]["description"].title()

                    st.success(f"**{name}, {country}**")
                    c1, c2, c3, c4 = st.columns(4)
                    c1.metric("Temperature", f"{temp} °C")
                    c2.metric("Feels like", f"{feels} °C")
                    c3.metric("Humidity", f"{humidity}%")
                    c4.metric("Conditions", desc)

                elif resp.status_code == 404:
                    st.error(
                        f'City **"{city_input.strip()}"** not found. '
                        "Check the spelling and try again."
                    )
                else:
                    st.error(f"Weather service returned error {resp.status_code}.")
            except requests.exceptions.Timeout:
                st.error("Request timed out. Check your internet connection.")
            except Exception as exc:
                st.error(f"Unexpected error: {exc}")
