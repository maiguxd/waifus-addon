# Prueba del ataque "Combo Relámpago" (Guanteletes Relámpago). Mira hacia donde quieres ver el efecto.
playsound game.player.attack.strong @s
playsound game.player.attack.strong @s
playsound ambient.weather.lightning.impact @s
particle waifu:guanteletes_relampago_chispas ^ ^0.9 ^1.5
particle waifu:guanteletes_relampago_rayo ^ ^0.9 ^1.5
tellraw @s {"rawtext":[{"text":"§dCombo Relámpago §7(Guanteletes Relámpago)"}]}
