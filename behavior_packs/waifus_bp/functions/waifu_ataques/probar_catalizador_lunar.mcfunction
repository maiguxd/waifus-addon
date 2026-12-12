# Prueba del ataque "Media Luna Plateada" (Catalizador Lunar). Mira hacia donde quieres ver el efecto.
playsound block.bell.hit @s
playsound random.orb @s
particle waifu:catalizador_lunar_media_luna ^ ^0.9 ^1.5
particle waifu:catalizador_lunar_destellos ^ ^0.9 ^1.5
particle waifu:catalizador_lunar_media_luna ^ ^0.9 ^3
tellraw @s {"rawtext":[{"text":"§dMedia Luna Plateada §7(Catalizador Lunar)"}]}
