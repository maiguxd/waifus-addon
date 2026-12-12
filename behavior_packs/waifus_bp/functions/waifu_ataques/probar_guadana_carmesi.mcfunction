# Prueba del ataque "Giro Carmesí" (Guadaña Carmesí). Mira hacia donde quieres ver el efecto.
playsound item.trident.throw @s
playsound mob.wither.shoot @s
particle waifu:guadana_carmesi_arco ~ ~0.9 ~
particle waifu:guadana_carmesi_chispas ~ ~0.9 ~
tellraw @s {"rawtext":[{"text":"§dGiro Carmesí §7(Guadaña Carmesí)"}]}
