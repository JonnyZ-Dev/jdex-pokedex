import sys
import os
import requests
import ctypes
from ctypes import wintypes
from PyQt6.QtCore import Qt, QThread, pyqtSignal, QAbstractNativeEventFilter, QCoreApplication
from PyQt6.QtGui import QPixmap, QKeyEvent, QIntValidator
from PyQt6.QtWidgets import (
    QApplication, QWidget, QVBoxLayout, QHBoxLayout, QLineEdit,
    QLabel, QPushButton, QScrollArea, QGridLayout, QFrame, QDialog, QComboBox, QSlider
)

WM_HOTKEY = 0x0312
MOD_ALT = 0x0001

VK_MAP = {
    'f1': 0x70, 'f2': 0x71, 'f3': 0x72, 'f4': 0x73, 'f5': 0x74, 'f6': 0x75,
    'f7': 0x76, 'f8': 0x77, 'f9': 0x78, 'f10': 0x79, 'f11': 0x7A, 'f12': 0x7B,
    'space': 0x20, 'tab': 0x09, 'capslock': 0x14, 'enter': 0x0D
}

CACHE_DIR = os.path.join(os.path.dirname(__file__), "cache_jdex")
os.makedirs(CACHE_DIR, exist_ok=True)

ITEMS_TRANSLATION = {
    'moon-stone': 'Pedra da Lua', 'sun-stone': 'Pedra do Sol', 'water-stone': 'Pedra da Água',
    'fire-stone': 'Pedra do Fogo', 'thunder-stone': 'Pedra do Trovão', 'leaf-stone': 'Pedra da Folha',
    'ice-stone': 'Pedra do Gelo', 'shiny-stone': 'Pedra do Brilho', 'dusk-stone': 'Pedra da Penumbra',
    'dawn-stone': 'Pedra da Alvorada', 'oval-stone': 'Pedra Oval', 'kings-rock': 'Rocha do Rei',
    'metal-coat': 'Revestimento de Metal', 'dragon-scale': 'Escama de Dragão', 'upgrade': 'Upgrade',
    'deep-sea-tooth': 'Dente Abissal', 'deep-sea-scale': 'Escama Abissal', 'protector': 'Protetor',
    'electirizer': 'Eletrizador', 'magmarizer': 'Magmatizador', 'reaper-cloth': 'Manto Terrível',
    'razor-claw': 'Garra Afiada', 'razor-fang': 'Presa Afiada'
}

STATS_TRANSLATION = {
    'pt': {'hp': 'PS', 'attack': 'Ataque', 'defense': 'Defesa', 'special-attack': 'Ataque Esp.',
           'special-defense': 'Defesa Esp.', 'speed': 'Velocidade'},
    'en': {'hp': 'HP', 'attack': 'Attack', 'defense': 'Defense', 'special-attack': 'SpAtk', 'special-defense': 'SpDef',
           'speed': 'Speed'}
}

NATURES_MAP = {
    'pt': {
        'attack': 'Inflexível / Alegre (+Atk, -SpAtk / +Vel, -SpAtk)',
        'special-attack': 'Modesta / Tímida (+SpAtk, -Atk / +Vel, -Atk)',
        'defense': 'Travessa / Ousada (+Def, -SpAtk / +Def, -Atk)',
        'special-defense': 'Cuidadosa / Calma (+SpDef, -SpAtk / +SpDef, -Atk)',
        'speed': 'Alegre / Tímida (+Vel, -SpAtk / +Vel, -Atk)',
        'hp': 'Ousada / Travessa'
    },
    'en': {
        'attack': 'Adamant / Jolly (+Atk, -SpAtk / +Speed, -SpAtk)',
        'special-attack': 'Modest / Timid (+SpAtk, -Atk / +Speed, -Atk)',
        'defense': 'Impish / Bold (+Def, -SpAtk / +Speed, -Atk)',
        'special-defense': 'Careful / Calm (+SpDef, -SpAtk / +Speed, -Atk)',
        'speed': 'Jolly / Timid (+Speed, -SpAtk / +Speed, -Atk)',
        'hp': 'Bold / Impish'
    }
}


class WinEventFilter(QAbstractNativeEventFilter):
    def __init__(self, callback):
        super().__init__()
        self.callback = callback

    def nativeEventFilter(self, event_type, message):
        if event_type == "windows_generic_MSG":
            msg = wintypes.MSG.from_address(int(message))
            if msg.message == WM_HOTKEY:
                self.callback()
                return True, 0
        return False, 0


class PokemonListLoader(QThread):
    list_loaded = pyqtSignal(list)

    def run(self):
        try:
            url = "https://pokeapi.co/api/v2/pokemon?limit=1025"
            res = requests.get(url).json()
            results = res.get('results', [])
            pokemon_list = [{'id': idx, 'name': p['name']} for idx, p in enumerate(results, start=1)]
            self.list_loaded.emit(pokemon_list)
        except Exception as e:
            print(f"Erro ao carregar lista: {e}")


class FetchPokemonThread(QThread):
    data_loaded = pyqtSignal(dict, bytes, bytes, str)

    def __init__(self, pokemon_id, lang):
        super().__init__()
        self.pokemon_id = pokemon_id
        self.lang = lang

    def run(self):
        try:
            url = f"https://pokeapi.co/api/v2/pokemon/{self.pokemon_id}"
            res = requests.get(url).json()

            normal_url = res['sprites']['other']['official-artwork']['front_default'] or res['sprites']['front_default']
            shiny_url = res['sprites']['other']['official-artwork']['front_shiny'] or res['sprites']['front_shiny']

            img_normal_bytes = requests.get(normal_url).content if normal_url else b''
            img_shiny_bytes = requests.get(shiny_url).content if shiny_url else b''

            evo_str = ""
            if 'species' in res and 'url' in res['species']:
                species_url = res['species']['url']
                species_data = requests.get(species_url).json()
                if 'evolution_chain' in species_data and species_data['evolution_chain']:
                    evo_chain_url = species_data['evolution_chain']['url']
                    evo_data = requests.get(evo_chain_url).json()
                    evo_str = self.parse_evolution_chain(evo_data['chain'], res['name']) or ""

            self.data_loaded.emit(res, img_normal_bytes, img_shiny_bytes, evo_str)
        except Exception as e:
            print(f"Erro ao buscar detalhes: {e}")

    def parse_evolution_chain(self, chain_node, current_name):
        if chain_node['species']['name'].lower() == current_name.lower():
            if not chain_node['evolves_to']:
                return "Não possui evolução posterior" if self.lang == 'pt' else "No further evolution"

            results = []
            for evo in chain_node['evolves_to']:
                target_name = evo['species']['name'].capitalize()
                details_list = evo.get('evolution_details', [])
                conds = []
                if details_list:
                    d = details_list[0]
                    trigger = d.get('trigger', {}).get('name', '')
                    is_pt = self.lang == 'pt'
                    if trigger == 'trade':
                        conds.append("Troca" if is_pt else "Trade")
                    elif trigger == 'use-item' and d.get('item'):
                        item_raw = d['item']['name']
                        item = ITEMS_TRANSLATION.get(item_raw,
                                                     item_raw.replace('-', ' ').title()) if is_pt else item_raw.replace(
                            '-', ' ').title()
                        conds.append(f"Usar {item}" if is_pt else f"Use {item}")
                    elif trigger == 'level-up':
                        if d.get('min_level'):
                            conds.append(f"Nível {d['min_level']}" if is_pt else f"Level {d['min_level']}")
                        if not conds:
                            conds.append("Level UP")

                cond_str = f" ({', '.join(conds)})" if conds else ""
                evo_verb = "Evolui para" if is_pt else "Evolves into"
                results.append(f"{evo_verb} {target_name}{cond_str}")

            return " | ".join(results)

        for evo in chain_node['evolves_to']:
            res = self.parse_evolution_chain(evo, current_name)
            if res is not None:
                return res
        return None


# Configurações com Entrada Livre de Largura e Altura
class SettingsDialog(QDialog):
    def __init__(self, current_key, current_lang, current_opacity, current_size, parent=None):
        super().__init__(parent)
        self.setWindowTitle("Configurações - Jdex")
        self.setFixedSize(320, 360)
        self.selected_key = current_key
        self.is_capturing = False
        self.parent_window = parent

        self.setStyleSheet("""
            QDialog { background-color: #1a237e; color: white; }
            QLabel { color: white; font-size: 11px; font-weight: bold; }
            QLineEdit, QComboBox { background-color: #0d47a1; color: white; border-radius: 6px; padding: 5px; border: 1px solid #1976d2; }
            QPushButton { background-color: #29b6f6; color: #0d47a1; font-weight: bold; border-radius: 6px; padding: 6px; }
            QPushButton:hover { background-color: #4fc3f7; }
            QSlider::groove:horizontal { border: 1px solid #1976d2; height: 6px; background: #0d47a1; border-radius: 3px; }
            QSlider::handle:horizontal { background: #29b6f6; border: 1px solid #0d47a1; width: 14px; margin-top: -4px; margin-bottom: -4px; border-radius: 7px; }
        """)

        layout = QVBoxLayout()

        # Entradas Personalizadas de Tamanho (Largura x Altura)
        layout.addWidget(QLabel("Tamanho Livre da Janela (Largura x Altura px):"))
        size_layout = QHBoxLayout()

        self.txt_width = QLineEdit(str(current_size[0]))
        self.txt_width.setValidator(QIntValidator(150, 3840))
        self.txt_width.setPlaceholderText("Largura")

        lbl_x = QLabel("x")
        lbl_x.setAlignment(Qt.AlignmentFlag.AlignCenter)

        self.txt_height = QLineEdit(str(current_size[1]))
        self.txt_height.setValidator(QIntValidator(100, 2160))
        self.txt_height.setPlaceholderText("Altura")

        size_layout.addWidget(self.txt_width)
        size_layout.addWidget(lbl_x)
        size_layout.addWidget(self.txt_height)
        layout.addLayout(size_layout)

        # Idioma
        layout.addWidget(QLabel("Idioma dos Itens, Natures e EVs:"))
        self.combo_lang = QComboBox()
        self.combo_lang.addItem("Português (PT-BR)", "pt")
        self.combo_lang.addItem("Inglês (EN)", "en")
        index = self.combo_lang.findData(current_lang)
        if index >= 0:
            self.combo_lang.setCurrentIndex(index)
        layout.addWidget(self.combo_lang)

        # Opacidade
        self.lbl_opacity = QLabel(f"Transparência da Janela: {int(current_opacity * 100)}%")
        layout.addWidget(self.lbl_opacity)

        self.slider_opacity = QSlider(Qt.Orientation.Horizontal)
        self.slider_opacity.setMinimum(10)
        self.slider_opacity.setMaximum(100)
        self.slider_opacity.setValue(int(current_opacity * 100))
        self.slider_opacity.valueChanged.connect(self.update_opacity_preview)
        layout.addWidget(self.slider_opacity)

        # Atalho
        layout.addWidget(QLabel("Atalho para abrir/ocultar (ALT + Tecla):"))
        self.btn_capture = QPushButton(f"Atalho Atual: ALT + {self.selected_key.upper()}")
        self.btn_capture.setStyleSheet("background-color: #0288d1; color: white;")
        self.btn_capture.clicked.connect(self.start_capture)
        layout.addWidget(self.btn_capture)

        self.lbl_status = QLabel("<small style='color: #b0bec5;'>Digite os valores e salve</small>")
        self.lbl_status.setWordWrap(True)
        layout.addWidget(self.lbl_status)

        btn_save = QPushButton("Salvar Alterações")
        btn_save.clicked.connect(self.accept)
        layout.addWidget(btn_save)

        self.setLayout(layout)

    def update_opacity_preview(self, val):
        self.lbl_opacity.setText(f"Transparência da Janela: {val}%")
        if self.parent_window:
            self.parent_window.setWindowOpacity(val / 100.0)

    def start_capture(self):
        self.is_capturing = True
        self.btn_capture.setText("Pressione a tecla com ALT...")
        self.btn_capture.setStyleSheet("background-color: #fbc02d; color: #212121;")
        self.setFocus()

    def keyPressEvent(self, event: QKeyEvent):
        if self.is_capturing:
            key = event.key()
            if key in (Qt.Key.Key_Control, Qt.Key.Key_Shift, Qt.Key.Key_Alt, Qt.Key.Key_Meta):
                return

            key_text = ""
            if key >= Qt.Key.Key_F1 and key <= Qt.Key.Key_F12:
                f_num = key - Qt.Key.Key_F1 + 1
                key_text = f"f{f_num}"
            elif key == Qt.Key.Key_Space:
                key_text = "space"
            elif key == Qt.Key.Key_Tab:
                key_text = "tab"
            else:
                key_text = event.text().lower().strip()

            if key_text:
                self.selected_key = key_text
                self.btn_capture.setText(f"Atalho Definido: ALT + {key_text.upper()}")
                self.btn_capture.setStyleSheet("background-color: #2e7d32; color: white;")
                self.lbl_status.setText(
                    f"<small style='color: #a5d6a7;'>Atalho ALT+{key_text.upper()} salvo com sucesso!</small>")
                self.is_capturing = False
        else:
            super().keyPressEvent(event)

    def get_settings(self):
        w = int(self.txt_width.text()) if self.txt_width.text().isdigit() else 450
        h = int(self.txt_height.text()) if self.txt_height.text().isdigit() else 280
        return self.selected_key, self.combo_lang.currentData(), self.slider_opacity.value() / 100.0, (w, h)


class RotomPokedexOverlay(QWidget):
    def __init__(self):
        super().__init__()
        self.drag_position = None

        self.pokemon_cache = {}
        self.current_pokemon_data = None
        self.is_shiny = False
        self.normal_img_bytes = b''
        self.shiny_img_bytes = b''
        self.evo_text = ""

        self.filtered_pokemon = []
        self.displayed_count = 0
        self.batch_size = 60

        self.selected_key = 'f10'
        self.current_lang = 'pt'
        self.window_opacity = 1.0
        self.current_size = (480, 300)

        self.setMouseTracking(True)
        self.initUI()

        self.win_event_filter = WinEventFilter(self.toggle_visibility)
        QCoreApplication.instance().installNativeEventFilter(self.win_event_filter)

        self.register_shortcut(self.selected_key)

        self.loader = PokemonListLoader()
        self.loader.list_loaded.connect(self.populate_grid)
        self.loader.start()

    def register_shortcut(self, key_name):
        try:
            hwnd = int(self.winId())
            ctypes.windll.user32.UnregisterHotKey(ctypes.c_int(hwnd), ctypes.c_int(1))

            key_name = key_name.lower().strip()
            vk = 0

            if key_name in VK_MAP:
                vk = VK_MAP[key_name]
            elif len(key_name) == 1:
                vk = ord(key_name.upper())

            if vk != 0:
                res = ctypes.windll.user32.RegisterHotKey(
                    ctypes.c_int(hwnd),
                    ctypes.c_int(1),
                    ctypes.c_uint(MOD_ALT),
                    ctypes.c_uint(vk)
                )
                if res != 0:
                    self.selected_key = key_name
                    return True

            return False
        except Exception as e:
            print(f"Erro ao registrar atalho: {e}")
            return False

    def initUI(self):
        self.setWindowFlags(Qt.WindowType.WindowStaysOnTopHint | Qt.WindowType.FramelessWindowHint)
        self.setAttribute(Qt.WidgetAttribute.WA_TranslucentBackground, True)
        self.setWindowOpacity(self.window_opacity)

        self.setMinimumSize(180, 120)
        self.resize(self.current_size[0], self.current_size[1])

        main_layout = QVBoxLayout(self)
        main_layout.setContentsMargins(4, 4, 4, 4)

        self.main_frame = QFrame(self)
        self.main_frame.setStyleSheet("""
            QFrame {
                background-color: #e65100;
                border-radius: 14px;
                border: 3px solid #bf360c;
            }
        """)

        layout = QHBoxLayout(self.main_frame)
        layout.setContentsMargins(8, 8, 8, 8)
        layout.setSpacing(8)

        # Panel Esquerdo (Busca)
        self.left_panel = QFrame()
        self.left_panel.setMinimumWidth(150)
        self.left_panel.setStyleSheet("background-color: #1a237e; border-radius: 8px; border: 1px solid #283593;")
        left_layout = QVBoxLayout(self.left_panel)
        left_layout.setContentsMargins(4, 4, 4, 4)

        self.search_input = QLineEdit()
        self.search_input.setPlaceholderText("🔍 Buscar...")
        self.search_input.setStyleSheet(
            "background-color: #0d47a1; color: white; border-radius: 4px; padding: 3px; font-weight: bold; border: 1px solid #1976d2; font-size: 10px;")
        self.search_input.textChanged.connect(self.filter_list)
        left_layout.addWidget(self.search_input)

        self.scroll_area = QScrollArea()
        self.scroll_area.setWidgetResizable(True)
        self.scroll_area.setStyleSheet("QScrollArea { border: none; background: transparent; }")
        self.scroll_area.verticalScrollBar().valueChanged.connect(self.check_scroll_bottom)

        self.grid_widget = QWidget()
        self.grid_layout = QGridLayout(self.grid_widget)
        self.grid_layout.setSpacing(3)
        self.scroll_area.setWidget(self.grid_widget)

        left_layout.addWidget(self.scroll_area)
        layout.addWidget(self.left_panel, stretch=2)

        # Panel Direito (Pokémon)
        self.right_panel = QFrame()
        self.right_panel.setStyleSheet("background-color: #0288d1; border-radius: 8px; border: 1px solid #01579b;")
        right_layout = QVBoxLayout(self.right_panel)
        right_layout.setContentsMargins(6, 6, 6, 6)

        top_bar = QHBoxLayout()
        self.lbl_title = QLabel("Jdex | ...")
        self.lbl_title.setStyleSheet("color: white; font-size: 11px; font-weight: bold;")

        btn_settings = QPushButton("⚙")
        btn_settings.setFixedSize(18, 18)
        btn_settings.setStyleSheet(
            "QPushButton { background-color: #37474f; color: white; font-weight: bold; border-radius: 9px; font-size: 10px; } QPushButton:hover { background-color: #455a64; }")
        btn_settings.clicked.connect(self.open_settings)

        btn_minimize = QPushButton("-")
        btn_minimize.setFixedSize(18, 18)
        btn_minimize.setStyleSheet(
            "QPushButton { background-color: #ffb300; color: white; font-weight: bold; border-radius: 9px; font-size: 10px; } QPushButton:hover { background-color: #ffa000; }")
        btn_minimize.clicked.connect(self.showMinimized)

        btn_close = QPushButton("X")
        btn_close.setFixedSize(18, 18)
        btn_close.setStyleSheet(
            "QPushButton { background-color: #d32f2f; color: white; font-weight: bold; border-radius: 9px; font-size: 9px; } QPushButton:hover { background-color: #b71c1c; }")
        btn_close.clicked.connect(self.close)

        top_bar.addWidget(self.lbl_title)
        top_bar.addStretch()
        top_bar.addWidget(btn_settings)
        top_bar.addWidget(btn_minimize)
        top_bar.addWidget(btn_close)
        right_layout.addLayout(top_bar)

        screen_frame = QFrame()
        screen_frame.setStyleSheet("background-color: #81d4fa; border-radius: 6px; border: 1px solid #29b6f6;")
        screen_layout = QHBoxLayout(screen_frame)
        screen_layout.setContentsMargins(4, 4, 4, 4)

        # Imagem do Pokémon Com Trava de Tamanho Controlada
        self.lbl_image = QLabel()
        self.lbl_image.setAlignment(Qt.AlignmentFlag.AlignCenter)
        self.lbl_image.setMaximumSize(140, 140)
        screen_layout.addWidget(self.lbl_image)

        btn_side_layout = QVBoxLayout()
        self.btn_shiny = QPushButton("✨")
        self.btn_shiny.setFixedSize(28, 22)
        self.btn_shiny.setStyleSheet(
            "QPushButton { background-color: #fbc02d; color: #212121; font-weight: bold; border-radius: 4px; border: 1px solid #f57f17; font-size: 9px; } QPushButton:hover { background-color: #fdd835; }")
        self.btn_shiny.clicked.connect(self.toggle_shiny)

        btn_side_layout.addWidget(self.btn_shiny)
        screen_layout.addLayout(btn_side_layout)

        right_layout.addWidget(screen_frame)

        info_layout = QVBoxLayout()
        info_layout.setSpacing(2)
        self.lbl_evolution = QLabel("Evolução: -")
        self.lbl_evolution.setWordWrap(True)
        self.lbl_evolution.setStyleSheet(
            "background-color: #01579b; color: #e0f7fa; padding: 2px; border-radius: 4px; font-weight: bold; font-size: 9px;")

        self.lbl_nature = QLabel("Nature: -")
        self.lbl_nature.setStyleSheet(
            "background-color: #0277bd; color: white; padding: 2px; border-radius: 4px; font-weight: bold; font-size: 9px;")

        self.lbl_evs = QLabel("EVs: -")
        self.lbl_evs.setStyleSheet(
            "background-color: #0277bd; color: white; padding: 2px; border-radius: 4px; font-weight: bold; font-size: 9px;")

        info_layout.addWidget(self.lbl_evolution)
        info_layout.addWidget(self.lbl_nature)
        info_layout.addWidget(self.lbl_evs)
        right_layout.addLayout(info_layout)

        layout.addWidget(self.right_panel, stretch=3)
        main_layout.addWidget(self.main_frame)

    def mousePressEvent(self, event):
        if event.button() == Qt.MouseButton.LeftButton:
            self.drag_position = event.globalPosition().toPoint() - self.frameGeometry().topLeft()
            event.accept()

    def mouseMoveEvent(self, event):
        if event.buttons() == Qt.MouseButton.LeftButton and self.drag_position is not None:
            self.move(event.globalPosition().toPoint() - self.drag_position)
            event.accept()

    def mouseReleaseEvent(self, event):
        self.drag_position = None

    def open_settings(self):
        dialog = SettingsDialog(self.selected_key, self.current_lang, self.window_opacity, self.current_size, self)
        if dialog.exec():
            new_key, new_lang, new_opacity, new_size = dialog.get_settings()
            self.current_lang = new_lang
            self.window_opacity = new_opacity
            self.current_size = new_size
            self.setWindowOpacity(self.window_opacity)
            self.resize(self.current_size[0], self.current_size[1])
            if new_key:
                self.register_shortcut(new_key)
            if self.current_pokemon_data:
                self.update_display()

    def populate_grid(self, pokemon_list):
        self.all_pokemon = pokemon_list
        self.filtered_pokemon = pokemon_list
        self.reset_and_render_grid()
        if pokemon_list:
            self.select_pokemon(pokemon_list[0]['id'])

    def reset_and_render_grid(self):
        for i in reversed(range(self.grid_layout.count())):
            widget = self.grid_layout.itemAt(i).widget()
            if widget:
                widget.setParent(None)

        self.displayed_count = 0
        self.append_more_pokemon()

    def append_more_pokemon(self):
        if self.displayed_count >= len(self.filtered_pokemon):
            return

        next_batch = self.filtered_pokemon[self.displayed_count: self.displayed_count + self.batch_size]
        cols = 3

        for p in next_batch:
            row = self.displayed_count // cols
            col = self.displayed_count % cols

            btn = QPushButton(f"{p['id']:04d}\n{p['name'].capitalize()}")
            btn.setMinimumSize(35, 30)
            btn.setStyleSheet(
                "QPushButton { background-color: #29b6f6; color: #0d47a1; font-weight: bold; font-size: 8px; border-radius: 4px; border: 1px solid #0288d1; } QPushButton:hover { background-color: #4fc3f7; }")
            p_id = p['id']
            btn.clicked.connect(lambda _, pid=p_id: self.select_pokemon(pid))
            self.grid_layout.addWidget(btn, row, col)

            self.displayed_count += 1

    def check_scroll_bottom(self, value):
        max_value = self.scroll_area.verticalScrollBar().maximum()
        if value >= max_value - 20:
            self.append_more_pokemon()

    def filter_list(self, text):
        query = text.lower().strip()
        if not query:
            self.filtered_pokemon = self.all_pokemon
        else:
            self.filtered_pokemon = [p for p in self.all_pokemon if query in p['name'] or query in str(p['id'])]

        self.reset_and_render_grid()

    def select_pokemon(self, pokemon_id):
        self.lbl_title.setText("Jdex | ...")
        self.is_shiny = False

        self.fetch_thread = FetchPokemonThread(pokemon_id, self.current_lang)
        self.fetch_thread.data_loaded.connect(self.on_pokemon_loaded)
        self.fetch_thread.start()

    def on_pokemon_loaded(self, data, normal_bytes, shiny_bytes, evo_str):
        self.current_pokemon_data = data
        self.normal_img_bytes = normal_bytes
        self.shiny_img_bytes = shiny_bytes
        self.evo_text = evo_str
        self.update_display()

    def update_display(self):
        data = self.current_pokemon_data
        if not data:
            return

        p_id = data['id']
        name = data['name'].upper()
        self.lbl_title.setText(f"Jdex | {p_id:04d} {name}")

        bytes_to_use = self.shiny_img_bytes if self.is_shiny else self.normal_img_bytes
        if bytes_to_use:
            pixmap = QPixmap()
            pixmap.loadFromData(bytes_to_use)
            self.lbl_image.setPixmap(
                pixmap.scaled(130, 130, Qt.AspectRatioMode.KeepAspectRatio, Qt.TransformationMode.SmoothTransformation))

        self.lbl_evolution.setText(f"Evolução: {self.evo_text}")

        evs, max_stat_name, max_stat_val = [], "", -1
        lang_stats = STATS_TRANSLATION[self.current_lang]

        for stat in data['stats']:
            eff, s_name, base_val = stat['effort'], stat['stat']['name'], stat['base_stat']
            if eff > 0:
                translated = lang_stats.get(s_name, s_name.replace('-', ' ').title())
                evs.append(f"+{eff} {translated}")
            if base_val > max_stat_val:
                max_stat_val, max_stat_name = base_val, s_name

        texto_evs = ", ".join(evs) if evs else ("Nenhum EV" if self.current_lang == 'pt' else "No EVs")
        self.lbl_evs.setText(f"EVs Dropados: {texto_evs}")

        sugestao = NATURES_MAP[self.current_lang].get(max_stat_name, 'Adamant / Modest')
        self.lbl_nature.setText(f"Nature: {sugestao}")

    def toggle_shiny(self):
        if self.current_pokemon_data:
            self.is_shiny = not self.is_shiny
            self.update_display()

    def toggle_visibility(self):
        if self.isMinimized() or not self.isVisible():
            self.showNormal()
            self.activateWindow()
        else:
            self.hide()

    def closeEvent(self, event):
        hwnd = int(self.winId())
        ctypes.windll.user32.UnregisterHotKey(ctypes.c_int(hwnd), ctypes.c_int(1))
        event.accept()


if __name__ == '__main__':
    app = QApplication(sys.argv)
    overlay = RotomPokedexOverlay()
    overlay.show()
    sys.exit(app.exec())