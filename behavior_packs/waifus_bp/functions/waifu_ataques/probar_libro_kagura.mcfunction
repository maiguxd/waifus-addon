# Prueba del ataque "Rayo de Zorro" (Libro de Kagura). Mira hacia donde quieres ver el efecto.
playsound mob.evocation_illager.cast_spell @s
playsound ambient.weather.lightning.impact @s
particle waifu:libro_kagura_fuego_zorro ^-0.35 ^0.75 ^0.6
particle waifu:libro_kagura_fuego_zorro ~ ~0.9 ~
particle waifu:libro_kagura_rayo ^ ^0.9 ^1.5
particle waifu:libro_kagura_fuego_zorro ^ ^0.9 ^1.5
tellraw @s {"rawtext":[{"text":"§dRayo de Zorro §7(Libro de Kagura)"}]}
