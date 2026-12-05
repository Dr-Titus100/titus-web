---
title: "Finding the hidden rhythms in 51 years of Tamale's climate"
description: "For a research methods course during my master's, I used four statistical tools to look for patterns in Tamale's rain and temperature from 1960 to 2010."
date: 2026-12-05T13:10:00Z
tags: ["Research"]
---

In February 2020, during my master's at the African Institute for Mathematical Sciences (AIMS) in Kigali, Rwanda, I completed a project for the Research Methods course. I chose Tamale, the capital of Ghana's Northern Region and the city my undergraduate thesis also studied. Tamale has one rainy season a year, and most farmers there depend on it.

The data came from the Climatic Research Unit (CRU) at the University of East Anglia, which publishes monthly climate records on a grid that covers the world's land. I used the records for Tamale from January 1960 to December 2010 and did all the analysis in R. In this dataset, September was the wettest month, with an average of 221.0 mm of rain.

The project had four parts. Each one asked a different question of the same data.

## 1. Which climate measures move together?

Cluster analysis groups similar things together. I used it on nine climate measures for September, including rainfall, the number of wet days, cloud cover, the average, lowest and highest temperatures, the daily temperature range, water vapour and potential evapotranspiration (how much water the air could draw from the ground and plants).

I tried three common grouping methods, called single linkage, average linkage and Ward's method. The first two gave the same answer, with two groups:

- **Wet group:** rainfall, wet days and cloud cover
- **Warm group:** all the temperature measures, water vapour and evapotranspiration

Both groups make physical sense. More cloud brings more rain and more wet days, and temperature, humidity and evaporation all drive one another in the air. Ward's method kept the wet group but split the warm group in two. It put evapotranspiration with the daily temperature range, which also makes sense, because a wider gap between day and night temperatures makes the air hungrier for moisture.

## 2. Which years were unusual?

I also grouped the years by how similar their Septembers were. Here the three methods disagreed in a useful way. Single linkage is quick to flag odd cases, and it marked September 1989 as an outlier at every level. Average linkage flagged 1975 instead. Ward's method flagged no outliers at all. Each method is built differently, and that changes how readily it spots an unusual year.

## 3. What hidden processes drive the climate?

Principal component analysis (PCA) takes many related measures and finds a few underlying patterns that explain most of the variation. I set myself the goal of keeping enough patterns to explain at least 80% of the variation. The first three principal components did that, explaining 84% between them (46%, 23% and 16%).

Each pattern had a clear physical meaning:

- **Pattern 1, heat:** when it's strong, temperatures, water vapour and evapotranspiration all rise.
- **Pattern 2, rain:** when it's strong, rainfall and wet days rise and the gap between day and night temperatures shrinks. Wet ground keeps nights warmer and days cooler.
- **Pattern 3, cloud:** when it's strong, cloud cover rises and evapotranspiration falls, because air that is already full of moisture forms clouds and takes up less water.

These patterns matched the groups from the cluster analysis. Pattern 2 was at its highest in September 1989, which helps explain why single linkage kept singling that year out. I also tried rotating the patterns, a standard step that spreads the explained variation more evenly. The first pattern's share fell by about 8 points, but the same measures stayed linked to the same patterns, so the interpretation held.

## 4. What cycles run through the data?

For the last part I used all months, not only September, and looked at rainfall and temperature as time series.

**No clear long-term trend.** A straight line fitted through 51 years of rainfall and temperature was nearly flat. I judged this by eye only, without a formal trend test, so it's a rough check.

**A strong yearly rhythm.** Each month was strongly related to the same month one and two years earlier, which is what a seasonal climate looks like in the numbers.

**Rain cools the month it falls in.** In the same month, rainfall and temperature moved in opposite directions (a correlation of −0.49). The two series also had a strong cross-correlation at lags of about five and seven months (that is, when one series is shifted by that many months against the other). I read this as a sign of how long each season lasts. Tamale moves from dry to wet over roughly seven months and from wet to dry over roughly five.

**A main cycle and two smaller ones.** Spectral analysis splits a series into the regular cycles inside it. Both rainfall and temperature had one dominant cycle of 12 months, plus smaller cycles of six months and four months. A six-month moving average smoothed away the smaller cycles and left only the yearly one. The six-month cycle was stronger in temperature than in rainfall.

**The yearly cycle never switched off.** Wavelet analysis shows how cycles change over time. It confirmed that the yearly cycle stayed active in every year from 1960 to 2010. I compared two wavelet types, Morlet and Paul. The Paul wavelet reacted much more to short disturbances.

**Rain leads and temperature follows.** A wavelet coherence plot showed rainfall and temperature running in opposite phase over the one-to-two-year cycle, with rainfall partly leading. That fits what people in Tamale live through. The rainy months bring cooler weather, and the dry harmattan months bring heat.

## What I took from it

All four methods told a consistent story. Tamale's climate is governed by a strong, steady yearly cycle in which rain and heat take turns. The project was also a good lesson in method. Different tools can disagree about details, such as which year counts as unusual, and the reasons for the disagreement are often informative.

The project has limits. CRU data come from a gridded model built from station records, so they smooth over local detail. The cluster analysis and PCA used September only. And the trend check was visual. My undergraduate thesis looked at Tamale's rainfall with formal trend tests and station data, and it's also [written up on this blog](../what-31-years-of-rain-records-say-about-tamale/).

## Sources

- Nde, T. N. (2020). *Research Methods, Assignment RM2: Cluster analysis, principal component analysis and time series analysis of climate data for Tamale, Ghana.* Course project, African Institute for Mathematical Sciences, Rwanda.
- Climatic Research Unit, University of East Anglia: [CRU TS 4.03 gridded climate data](https://crudata.uea.ac.uk/cru/data/hrg/cru_ts_4.03/), accessed January 20, 2020.
