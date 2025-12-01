import json
from collections import Counter
import os

# Clé que nous allons utiliser pour l'unicité.
# Basé sur votre fichier, la clé est 'id'.
ID_KEY = 'id' 

file_path = os.path.join(os.path.dirname(__file__), 'data', 'pokemon.json')

try:
    with open(file_path, 'r', encoding='utf-8') as f:
        data = json.load(f)

    if not isinstance(data, list):
        print("Erreur: Le fichier JSON ne contient pas une liste (tableau) à sa racine.")
        exit()

    all_ids = []
    # Parcourir chaque élément du tableau
    for index, item in enumerate(data):
        # S'assurer que chaque élément est bien un objet (dictionnaire)
        if isinstance(item, dict):
            pokemon_id = item.get(ID_KEY)
            if pokemon_id is not None:
                all_ids.append(pokemon_id)
            else:
                print(f"⚠️ Avertissement : L'élément à l'index {index} n'a pas la clé '{ID_KEY}'.")
        else:
            print(f"⚠️ Avertissement : L'élément à l'index {index} n'est pas un objet : {item}")

    # Compter les doublons (inchangé)
    id_counts = Counter(all_ids)
    duplicates = {id_val: count for id_val, count in id_counts.items() if count > 1}

    if duplicates:
        print("🛑 ALERTE : IDs en double trouvés dans le fichier pokemon.json:")
        for id_val, count in duplicates.items():
            print(f"ID: {id_val} (Présent {count} fois)")
        
        # Trouver les noms des Pokémons associés
        print("\n--- Pokémons concernés (premières occurrences listées) ---")
        for dup_id in duplicates.keys():
            matching_pokemons = [p for p in data if isinstance(p, dict) and p.get(ID_KEY) == dup_id]
            for p in matching_pokemons:
                print(f"ID {dup_id} : {p.get('name_fr', 'Nom FR Inconnu')} / {p.get('name_en', 'Nom EN Inconnu')}")
    else:
        print("✅ Aucune duplication trouvée dans le champ 'id'.")

except FileNotFoundError:
    print(f"Erreur : Le fichier n'a pas été trouvé à l'emplacement: {file_path}")
except json.JSONDecodeError as e:
    print(f"Erreur : Le fichier n'est pas un JSON valide. Détails : {e}")
except Exception as e:
    print(f"Une erreur inattendue est survenue : {e}")