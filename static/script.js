// ==========================
// Elements
// ==========================

const cityInput = document.getElementById("city");
const searchBtn = document.getElementById("searchBtn");
const locationBtn = document.getElementById("locationBtn");

const cityName = document.getElementById("cityName");
const temperature = document.getElementById("temperature");
const condition = document.getElementById("condition");

const feelsLike = document.getElementById("feelsLike");
const humidity = document.getElementById("humidity");
const wind = document.getElementById("wind");
const visibility = document.getElementById("visibility");

const weatherIcon = document.getElementById("weatherIcon");

const forecastContainer = document.getElementById("forecastContainer");
const historyList = document.getElementById("historyList");

const loader = document.getElementById("loader");
const errorMessage = document.getElementById("errorMessage");

const clearHistoryBtn =
document.getElementById("clearHistoryBtn");


// ==========================
// Search Button
// ==========================

searchBtn.addEventListener("click",()=>{

    let city = cityInput.value.trim();


    if(city===""){

        errorMessage.innerText =
        "Please enter a city name.";

        return;

    }


    getWeather(city);

});



// ==========================
// Enter Key
// ==========================

cityInput.addEventListener("keypress",(e)=>{

    if(e.key==="Enter"){

        searchBtn.click();

    }

});



// ==========================
// Get Weather
// ==========================

async function getWeather(city){


    loader.style.display="block";

    errorMessage.innerText="";


    try{


        let response =
        await fetch(`/weather?city=${city}`);



        let data =
        await response.json();



        loader.style.display="none";



        if(!response.ok){


            errorMessage.innerText =
            data.message;


            return;

        }



        displayWeather(data.current);


        displayForecast(data.forecast);


        loadHistory();


    }



    catch(error){


        loader.style.display="none";


        errorMessage.innerText =
        "Server connection failed.";


        console.log(error);


    }


}





// ==========================
// Display Current Weather
// ==========================

function displayWeather(weather){


    cityName.innerText =
    weather.city;


    temperature.innerText =
    weather.temperature + " °C";


    condition.innerText =
    weather.condition;



    feelsLike.innerText =
    weather.feelsLike + " °C";



    humidity.innerText =
    weather.humidity + "%";



    wind.innerText =
    weather.wind + " km/h";



    visibility.innerText =
    weather.visibility + " km";



    weatherIcon.src =
    `https://openweathermap.org/img/wn/${weather.icon}@2x.png`;

}





// ==========================
// Forecast
// ==========================

function displayForecast(forecast){


    forecastContainer.innerHTML="";


    forecast.forEach(day=>{


        let card =
        document.createElement("div");


        card.className =
        "forecast-card";



        card.innerHTML = `

        <h3>${day.date}</h3>

        <img src="
        https://openweathermap.org/img/wn/${day.icon}@2x.png">

        <p>${day.temp} °C</p>

        <p>${day.condition}</p>

        `;



        forecastContainer.appendChild(card);



    });


}





// ==========================
// Load History
// ==========================

async function loadHistory(){


    let response =
    await fetch("/history");


    let history =
    await response.json();



    historyList.innerHTML="";



    history.forEach(item=>{


        let li =
        document.createElement("li");



        li.innerText =
        item.city;



        li.onclick=()=>{

            getWeather(item.city);

        };



        historyList.appendChild(li);



    });


}





// ==========================
// Clear History
// ==========================

clearHistoryBtn.addEventListener(
"click",
async()=>{


    await fetch("/clear-history",{

        method:"POST"

    });


    loadHistory();


});





// ==========================
// Current Location
// ==========================

locationBtn.addEventListener(
"click",
()=>{


    if(!navigator.geolocation){


        errorMessage.innerText =
        "Location not supported.";


        return;

    }



    navigator.geolocation.getCurrentPosition(
        
        async(position)=>{


            let lat =
            position.coords.latitude;


            let lon =
            position.coords.longitude;



            try{


                let response =
                await fetch(
                `/location?lat=${lat}&lon=${lon}`
                );



                let data =
                await response.json();



                getWeather(data.city);


            }


            catch(error){


                errorMessage.innerText =
                "Unable to get location.";

            }


        },


        ()=>{


            errorMessage.innerText =
            "Location permission denied.";


        }


    );


});




// ==========================
// Load History on Start
// ==========================

window.onload=()=>{

    loadHistory();

};