import SwiftUI
import UserNotifications

@main
struct AwakeApp: App {
    @UIApplicationDelegateAdaptor(AppDelegate.self) private var delegate
    @Environment(\.scenePhase) private var phase

    var body: some Scene {
        WindowGroup {
            RootView()
                .environment(AppModel.shared)
                .environment(AppModel.shared.player)
                .onOpenURL { url in DeepLink(url).map(AppModel.shared.open) }
        }
        .onChange(of: phase) { _, phase in
            switch phase {
            case .active: AppModel.shared.becameActive()
            case .background: AppModel.shared.player.leftForeground()
            default: break
            }
        }
    }
}

final class AppDelegate: NSObject, UIApplicationDelegate, UNUserNotificationCenterDelegate {
    func application(_ application: UIApplication, didFinishLaunchingWithOptions options: [UIApplication.LaunchOptionsKey: Any]? = nil) -> Bool {
        UNUserNotificationCenter.current().delegate = self
        return true
    }

    func userNotificationCenter(_ center: UNUserNotificationCenter, didReceive response: UNNotificationResponse) async {
        let link = (response.notification.request.content.userInfo["link"] as? String).flatMap(URL.init(string:)).flatMap(DeepLink.init)
        await MainActor.run { link.map(AppModel.shared.open) }
    }

    func userNotificationCenter(_ center: UNUserNotificationCenter, willPresent notification: UNNotification) async -> UNNotificationPresentationOptions {
        [.banner]
    }
}
