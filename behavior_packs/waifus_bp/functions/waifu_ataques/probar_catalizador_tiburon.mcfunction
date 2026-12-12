# Prueba del ataque "Mordida Marina" (Catalizador Tiburón). Mira hacia donde quieres ver el efecto.
playsound random.splash @s
playsound item.trident.riptide_1 @s
particle waifu:catalizador_tiburon_ola_agua ^ ^0.1 ^1.5
particle waifu:catalizador_tiburon_mordida ^ ^0.9 ^1.5
tellraw @s {"rawtext":[{"text":"§dMordida Marina §7(Catalizador Tiburón)"}]}
