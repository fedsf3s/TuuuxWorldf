package dev.tuuux.visuals;

import net.fabricmc.api.ClientModInitializer;
import net.fabricmc.fabric.api.client.event.lifecycle.v1.ClientTickEvents;
import net.fabricmc.fabric.api.client.keybinding.v1.KeyBindingHelper;
import net.fabricmc.fabric.api.client.rendering.v1.HudRenderCallback;
import net.minecraft.client.option.KeyBinding;
import net.minecraft.client.util.InputUtil;
import net.minecraft.text.Text;
import org.lwjgl.glfw.GLFW;

public final class TuuuxVisualsClient implements ClientModInitializer {
    public static final String BRAND = "TuuuxVisuals";
    public static boolean showFps = true;
    public static boolean smoothUi = true;
    public static boolean compactParticles = false;
    private static KeyBinding openMenu;

    @Override
    public void onInitializeClient() {
        openMenu = KeyBindingHelper.registerKeyBinding(new KeyBinding(
                "key.tuuuxvisuals.open_menu", InputUtil.Type.KEYSYM,
                GLFW.GLFW_KEY_RIGHT_SHIFT, "category.tuuuxvisuals"));
        ClientTickEvents.END_CLIENT_TICK.register(client -> {
            while (openMenu.wasPressed()) {
                if (client.currentScreen == null) client.setScreen(new TuuuxClickScreen());
            }
        });
        HudRenderCallback.EVENT.register((drawContext, tickCounter) -> {
            var client = net.minecraft.client.MinecraftClient.getInstance();
            if (showFps && client.player != null) {
                String label = "§6TuuuxVisuals §8| §f" + client.getCurrentFps() + " FPS";
                drawContext.drawTextWithShadow(client.textRenderer, Text.literal(label), 8, 8, 0xFFFFFF);
            }
        });
    }
}
