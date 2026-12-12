# Prueba del ataque "Marea Astral" (Orbe Astrológico). Mira hacia donde quieres ver el efecto.
playsound random.orb @s
playsound mob.evocation_illager.cast_spell @s
particle waifu:orbe_astrologico_estrellas ^-0.35 ^0.75 ^0.6
particle waifu:orbe_astrologico_marea ^ ^0.9 ^1.5
particle waifu:orbe_astrologico_estrellas ^ ^0.9 ^1.5
tellraw @s {"rawtext":[{"text":"§dMarea Astral §7(Orbe Astrológico)"}]}
