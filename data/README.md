# Starfield Locations: data files

This folder holds the data behind [Starfield Locations](https://taosecurity.github.io/starfield-locations/) as plain files that scripts and AI tools can read.

The page lists the places you can travel to with the coc console command. The files below hold the same list.

The data was read from Starfield game version 1.16.244.0.

## Files

- `locations.json` and `locations.csv` hold every place the page lists (1,118 rows).
- `other-cells.json` and `other-cells.csv` hold the other cells the page folds away (632 rows).

The JSON files are one object with the keys `game_version`, `generated` (the date the files were made), `source` (the page address), `fields` (a one-sentence description of every field) and `rows` (the list of records). The CSV files hold the same rows in UTF-8 with a header row. Where a field is a list, the CSV joins its values with a semicolon and a space (`; `).

## Every place the page lists

Each row is one place. The rows are sorted by star system, then planet, then name. In the JSON file, the list fields (`part_of`, `also_changed_by`, `near` and `more_cells`) are lists. In the CSV file their values are joined with a semicolon and a space.

| Field | Meaning |
| --- | --- |
| `name` | The place's name as the page shows it. For the places marked name_source id, the name is made from the editor ID because the game has no name for the cell. |
| `name_source` | Where the name comes from: location, cell, world, marker or id (made from the editor ID). |
| `editor_id` | The cell's Editor ID. It is the value you give to the coc console command. |
| `console_command` | The console command that takes you to the place. |
| `part_of` | The larger places that contain this one, in the order the page shows them. |
| `planet` | The planet or moon the place is on. It is empty when the place has no fixed planet. |
| `system` | The star system the place is in. It is empty when the place has no fixed system. |
| `kind` | The kind of place, such as Dungeon, Town outdoors or In space. |
| `interior` | True when the place is an interior cell. |
| `group` | Where the place comes from: the base game or the name of an add-on. |
| `plugin` | The plugin file that defines the cell. |
| `local_id` | The cell's FormID inside its plugin, as a hex string without the load order prefix. |
| `also_changed_by` | Other plugins that change the same cell. |
| `near` | Other places the page lists as near this one. |
| `more_cells` | Editor IDs of further cells that belong to the same place and are folded into this row. |

## The other cells the page folds away

These cells are developer leftovers, templates and similar cells. The page keeps them in a closed table so that searches can still find them. Cells that only hold pack-in storage are counted on the page but not listed, so they are not in this file.

| Field | Meaning |
| --- | --- |
| `editor_id` | The cell's Editor ID. |
| `name` | The cell's name, when it has one. |
| `reason` | Why the page does not list the cell as a place, such as test or debug cell, POI template, ship template, cut content or no name. |
| `group` | Where the cell comes from: the base game or the name of an add-on. |
| `plugin` | The plugin file that defines the cell. |
| `local_id` | The cell's FormID inside its plugin, as a hex string without the load order prefix. |

## Notes

The `local_id` is the cell's FormID inside its own plugin. For Starfield.esm it is also the full FormID, with the prefix `0x00` in front.

Only names, Editor IDs and FormIDs are included. No game code or game files are in this folder.

## License

These files are released under the MIT License, the same license as the rest of this repository (see the LICENSE file in the repository root).
