# Prueba del ataque "Lluvia Estelar" (Catalizador Estelar). Mira hacia donde quieres ver el efecto.
playsound random.orb @s
playsound mob.evocation_illager.cast_spell @s
particle waifu:catalizador_estelar_brillo ^-0.35 ^0.75 ^0.6
particle waifu:catalizador_estelar_estrellas ^ ^0.9 ^1.5
particle waifu:catalizador_estelar_brillo ^ ^0.9 ^1.5
tellraw @s {"rawtext":[{"text":"§dLluvia Estelar §7(Catalizador Estelar)"}]}
