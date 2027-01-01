# GNU make for Linux development, cross-builds and MSYS2 UCRT64.
CXX ?= g++
WINCXX ?= x86_64-w64-mingw32-g++
WINDRES ?= x86_64-w64-mingw32-windres
OUT := build
WIN := $(OUT)/windows
FLAGS := -std=c++17 -Wall -Wextra -Wpedantic -Wno-unknown-pragmas -Isrc -Ithird_party/json11 -MMD -MP
WFLAGS := -DUNICODE -D_UNICODE -DNOMINMAX -D_WIN32_WINNT=0x0A00 -DWINVER=0x0A00 -Os -ffunction-sections -fdata-sections
LINK := -static -s -municode -Wl,--gc-sections,--no-insert-timestamp,--nxcompat,--dynamicbase,--high-entropy-va
COMMON := -lole32 -lshell32 -luuid
SOURCES := src/core/style.cpp src/core/components.cpp src/core/time.cpp src/core/model.cpp src/core/json.cpp src/core/store.cpp third_party/json11/json11.cpp
LOGIC := src/core/weather.cpp src/core/theme.cpp src/ui/access.cpp src/ui/editor.cpp src/ui/layout.cpp src/ui/paint.cpp src/ui/cards.cpp src/ui/scene.cpp
DESKTOP := src/win/access.cpp src/win/app.cpp src/win/input.cpp src/win/platform.cpp src/win/draw.cpp src/win/network.cpp src/win/dialog.cpp
linux = $(1:%.cpp=$(OUT)/host/%.o)
windows = $(1:%.cpp=$(OUT)/winobj/%.o)

.PHONY: all test windows cli previews
all: test windows
cli: $(OUT)/ariactl
test: $(OUT)/recovery $(OUT)/ariactl $(OUT)/core-tests $(OUT)/component-tests $(OUT)/editor-tests
	$(OUT)/recovery
	$(OUT)/core-tests
	$(OUT)/component-tests
	$(OUT)/editor-tests
	python3 tests/commands.py $(OUT)/ariactl
windows: $(WIN)/Aria.exe $(WIN)/ariactl.exe $(WIN)/Diagnostics/AriaCheck.exe
	mkdir -p $(WIN)/assets $(WIN)/themes $(WIN)/docs $(WIN)/third_party/runtime $(WIN)/third_party/json11
	cp assets/*.png $(WIN)/assets/
	cp themes/*.json $(WIN)/themes/
	cp README.md LICENSE NOTICE.md $(WIN)/
	cp docs/*.md $(WIN)/docs/
	cp third_party/json11/LICENSE.txt $(WIN)/third_party/json11/
	cp third_party/runtime/*.txt $(WIN)/third_party/runtime/

$(OUT)/host/%.o: %.cpp
	@mkdir -p $(@D)
	$(CXX) $(FLAGS) -O2 $(CXXFLAGS) -c $< -o $@
$(OUT)/winobj/%.o: %.cpp
	@mkdir -p $(@D)
	$(WINCXX) $(FLAGS) $(WFLAGS) -c $< -o $@
$(OUT)/ariactl: $(call linux,$(SOURCES) src/cli.cpp)
	$(CXX) $(LDFLAGS) $^ -o $@
$(OUT)/editor-tests: $(call linux,$(SOURCES) $(LOGIC) tests/editor.cpp)
	$(CXX) $(LDFLAGS) $^ -o $@
$(OUT)/component-tests: $(call linux,$(SOURCES) $(LOGIC) tests/components.cpp)
	$(CXX) $(LDFLAGS) $^ -o $@
$(OUT)/core-tests: $(call linux,$(SOURCES) $(LOGIC) tests/core.cpp)
	$(CXX) $(LDFLAGS) $^ -o $@
$(WIN)/Diagnostics/AriaCheck.exe: $(call windows,$(SOURCES) tools/check_windows.cpp)
	@mkdir -p $(@D)
	$(WINCXX) $(LINK) $^ -luuid -loleacc -loleaut32 -lpsapi -lgdi32 -lshcore -lole32 -lshell32 -o $@
$(WIN)/ariactl.exe: $(call windows,$(SOURCES) src/cli.cpp)
	@mkdir -p $(@D)
	$(WINCXX) $(LINK) $^ $(COMMON) -o $@
$(OUT)/winobj/aria.res: src/win/aria.rc src/win/aria.manifest assets/aria.ico
	@mkdir -p $(@D)
	$(WINDRES) -Isrc/win -Iassets $< -O coff -o $@
$(WIN)/Aria.exe: $(call windows,$(SOURCES) $(LOGIC) $(DESKTOP)) $(OUT)/winobj/aria.res
	@mkdir -p $(@D)
	$(WINCXX) $(LINK) -mwindows $^ -luuid -loleacc -loleaut32 -lgdiplus -lgdi32 -lcomctl32 -lwinhttp -ldwmapi -lshcore -lwtsapi32 -lruntimeobject $(COMMON) -o $@
-include $(wildcard $(OUT)/*/*.d $(OUT)/*/*/*.d $(OUT)/*/*/*/*.d)

$(OUT)/preview: $(call linux,$(SOURCES) $(LOGIC) tools/preview.cpp)
	$(CXX) $(LDFLAGS) $^ -o $@
previews: $(OUT)/preview
	$(OUT)/preview $(OUT)/previews
	for f in $(OUT)/previews/*.svg; do inkscape "$$f" --export-filename="$${f%.svg}.png" || exit 1; done

.PHONY: art
art:
	mkdir -p assets
	node tools/art/academy.mjs
	node tools/art/magic.mjs
	node tools/art/companions.mjs
	for id in clay silver; do node tools/art/$$id.mjs && inkscape build/art/$$id.svg --export-filename=assets/$$id.png || exit 1; done

.PHONY: bench weather-live
$(OUT)/bench: $(call linux,$(SOURCES) $(LOGIC) tools/bench.cpp)
	$(CXX) $(LDFLAGS) $^ -o $@
bench: $(OUT)/bench $(OUT)/ariactl
	$(OUT)/bench
	python3 tools/bench_cli.py $(OUT)/ariactl
$(OUT)/weather-probe: $(call linux,$(SOURCES) src/core/weather.cpp tools/weather_probe.cpp)
	$(CXX) $(LDFLAGS) $^ -o $@
weather-live: $(OUT)/weather-probe
	python3 tools/weather_live.py $(OUT)/weather-probe
$(OUT)/recovery: $(call linux,$(SOURCES) tests/recovery.cpp)
	$(CXX) $(LDFLAGS) $^ -o $@
