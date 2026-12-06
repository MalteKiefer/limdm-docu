// Mirrors the former MkDocs navigation: one category per help center collection.
// customProps of the top level categories feed the cards on the home page.
import type {SidebarsConfig} from '@docusaurus/plugin-content-docs';

const sidebars: SidebarsConfig = {
  docs: [
    {
      "type": "category",
      "label": "Getting started",
      "collapsible": true,
      "collapsed": true,
      "link": {
        "type": "doc",
        "id": "getting-started"
      },
      "items": [
        "getting-started",
        "operations/faq"
      ],
      "customProps": {
        "icon": "rocket-launch",
        "description": "Start a server, enroll your first device and check the result in about 15 minutes."
      }
    },
    {
      "type": "category",
      "label": "Concepts",
      "collapsible": true,
      "collapsed": true,
      "link": {
        "type": "doc",
        "id": "concepts/index"
      },
      "items": [
        "concepts/declarations-and-library",
        "concepts/blueprints",
        "concepts/directory",
        "concepts/commands",
        "concepts/tenants",
        "concepts/roles-and-scopes",
        "concepts/four-eyes",
        "concepts/audit-log",
        "concepts/agent-channel"
      ],
      "customProps": {
        "icon": "lightbulb-on-outline",
        "description": "The declarative model behind LiMDM: the agent cycle, device status and help in the console."
      }
    },
    {
      "type": "category",
      "label": "Installation",
      "collapsible": true,
      "collapsed": true,
      "link": {
        "type": "doc",
        "id": "installation/index"
      },
      "items": [
        {
          "type": "category",
          "label": "Server",
          "collapsible": true,
          "collapsed": true,
          "link": {
            "type": "generated-index",
            "slug": "/installation/server/"
          },
          "items": [
            "installation/docker",
            "installation/packages",
            "installation/after-first-sign-in",
            "installation/database",
            "installation/keys",
            "installation/load-balancer",
            "installation/high-availability",
            "installation/high-availability-recovery",
            "installation/hardening"
          ]
        },
        {
          "type": "category",
          "label": "Agent",
          "collapsible": true,
          "collapsed": true,
          "link": {
            "type": "doc",
            "id": "installation/agent/index"
          },
          "items": [
            "installation/agent/distributions",
            "installation/agent/enrollment",
            "installation/agent/manual",
            "installation/agent/proxmox",
            "installation/agent/behaviour",
            "installation/agent/updates",
            "installation/agent/files",
            "installation/desktop-login",
            "installation/desktop-login-reference"
          ]
        }
      ],
      "customProps": {
        "icon": "server-network",
        "description": "Supported systems, ports, files, requirements and the security model before you install."
      }
    },
    {
      "type": "category",
      "label": "Console guide",
      "collapsible": true,
      "collapsed": true,
      "link": {
        "type": "doc",
        "id": "console/index"
      },
      "items": [
        "console/roles",
        "console/profile",
        "console/directory",
        "console/devices",
        {
          "type": "category",
          "label": "Software",
          "collapsible": true,
          "collapsed": true,
          "link": {
            "type": "doc",
            "id": "console/software/index"
          },
          "items": [
            "console/software/add-software",
            "console/software/custom-installs",
            "console/software/hooks",
            "console/software/requests",
            "console/software/policy",
            "console/software/packages"
          ]
        },
        "console/workloads",
        "console/reports"
      ],
      "customProps": {
        "icon": "monitor-dashboard",
        "description": "The web console: its areas, the console app and former addresses."
      }
    },
    {
      "type": "category",
      "label": "Library reference",
      "collapsible": true,
      "collapsed": true,
      "link": {
        "type": "doc",
        "id": "library/index"
      },
      "items": [
        {
          "type": "category",
          "label": "Agent and compliance",
          "collapsible": true,
          "collapsed": true,
          "link": {
            "type": "generated-index",
            "slug": "/library/agent/"
          },
          "items": [
            "library/agent/agent",
            "library/agent/compliance",
            "library/agent/customchecks",
            "library/agent/privacy"
          ]
        },
        {
          "type": "category",
          "label": "Software",
          "collapsible": true,
          "collapsed": true,
          "link": {
            "type": "generated-index",
            "slug": "/library/software/"
          },
          "items": [
            "library/software/updates",
            "library/software/packages",
            "library/software/flatpak",
            "library/software/repositories",
            "library/software/artifacts"
          ]
        },
        {
          "type": "category",
          "label": "System",
          "collapsible": true,
          "collapsed": true,
          "link": {
            "type": "generated-index",
            "slug": "/library/system/"
          },
          "items": [
            "library/system/services",
            "library/system/files",
            "library/system/certificates",
            "library/system/sysctl-kernelmodules",
            "library/system/dns-ntp-proxy",
            "library/system/scripts",
            "library/system/network",
            "library/system/printers",
            "library/system/hostname",
            "library/system/logging"
          ]
        },
        {
          "type": "category",
          "label": "Security",
          "collapsible": true,
          "collapsed": true,
          "link": {
            "type": "generated-index",
            "slug": "/library/security/"
          },
          "items": [
            "library/security/firewall",
            "library/security/ssh-banner",
            "library/security/screenlock",
            "library/security/localusers",
            "library/security/dconf",
            "library/security/sudo",
            "library/security/polkit",
            "library/security/softwarestore",
            "library/security/bootloader",
            "library/security/diskencryption",
            "library/security/login",
            "library/security/osversion"
          ]
        }
      ],
      "customProps": {
        "icon": "book-open-variant",
        "description": "Every library item with an example, its fields and the behaviour per distribution."
      }
    },
    {
      "type": "category",
      "label": "Compliance",
      "collapsible": true,
      "collapsed": true,
      "link": {
        "type": "doc",
        "id": "compliance/index"
      },
      "items": [
        "compliance/checks",
        "compliance/frameworks",
        "compliance/policy",
        "compliance/custom-checks",
        "compliance/evidence"
      ],
      "customProps": {
        "icon": "shield-check-outline",
        "description": "How the agent runs checks, remediates and reports results per compliance level."
      }
    },
    {
      "type": "category",
      "label": "Patching",
      "collapsible": true,
      "collapsed": true,
      "link": {
        "type": "doc",
        "id": "patching/index"
      },
      "items": [
        "patching/rings",
        "patching/cve-data",
        "patching/vulnerabilities",
        "patching/rollback"
      ],
      "customProps": {
        "icon": "update",
        "description": "How LiMDM installs updates, with rules per update source."
      }
    },
    {
      "type": "category",
      "label": "Security",
      "collapsible": true,
      "collapsed": true,
      "link": {
        "type": "doc",
        "id": "security/index"
      },
      "items": [
        "security/console",
        "security/devices",
        "security/disk-encryption",
        "security/tpm",
        "security/lost-devices",
        "security/wipe",
        "security/remote-shell",
        "security/firewall-inventory",
        "security/network",
        "security/sso",
        "security/privacy",
        "security/reporting"
      ],
      "customProps": {
        "icon": "lock-outline",
        "description": "How LiMDM protects the console, the agent channel, the devices and the data."
      }
    },
    {
      "type": "category",
      "label": "WireGuard",
      "collapsible": true,
      "collapsed": true,
      "link": {
        "type": "doc",
        "id": "wireguard/index"
      },
      "items": [
        "wireguard/server",
        "wireguard/enrollment",
        "wireguard/console-access",
        "wireguard/troubleshooting"
      ],
      "customProps": {
        "icon": "server-network",
        "description": "Optional WireGuard transport: agents reach the server only through a tunnel."
      }
    },
    {
      "type": "category",
      "label": "Operations",
      "collapsible": true,
      "collapsed": true,
      "link": {
        "type": "doc",
        "id": "operations/index"
      },
      "items": [
        {
          "type": "category",
          "label": "Configuration",
          "collapsible": true,
          "collapsed": true,
          "link": {
            "type": "generated-index",
            "slug": "/operations/configuration/"
          },
          "items": [
            "operations/environment",
            "operations/settings"
          ]
        },
        {
          "type": "category",
          "label": "Backup",
          "collapsible": true,
          "collapsed": true,
          "link": {
            "type": "doc",
            "id": "operations/backup/index"
          },
          "items": [
            "operations/backup/schedules",
            "operations/backup/restore",
            "operations/backup/reference",
            "operations/backup/disaster-recovery"
          ]
        },
        "operations/key-rotation",
        "operations/retention",
        {
          "type": "category",
          "label": "Logs",
          "collapsible": true,
          "collapsed": true,
          "link": {
            "type": "doc",
            "id": "operations/logs/index"
          },
          "items": [
            "operations/logs/search",
            "operations/logs/archive"
          ]
        },
        "operations/notifications",
        "operations/upgrades",
        "operations/dns-name",
        "operations/releases",
        "operations/monitoring",
        "operations/sizing",
        "operations/command-line",
        "operations/troubleshooting"
      ],
      "customProps": {
        "icon": "cog-outline",
        "description": "Running LiMDM: backup, key rotation, restore and several instances in short."
      }
    },
    {
      "type": "category",
      "label": "API",
      "collapsible": true,
      "collapsed": true,
      "link": {
        "type": "doc",
        "id": "api/index"
      },
      "items": [
        "api/authentication",
        "api/conventions",
        "api/endpoints",
        "api/metrics",
        "api/reference",
        "api/agent-api"
      ],
      "customProps": {
        "icon": "api",
        "description": "The admin REST API for scripts, ticket systems and other integrations."
      }
    },
    {
      "type": "category",
      "label": "Desktop and CLI",
      "collapsible": true,
      "collapsed": true,
      "link": {
        "type": "doc",
        "id": "desktop/index"
      },
      "items": [
        "desktop/limdm",
        "desktop/limdm-agent"
      ],
      "customProps": {
        "icon": "laptop",
        "description": "The desktop app and tray icon users see in every graphical session."
      }
    },
    {
      "type": "category",
      "label": "Development",
      "collapsible": true,
      "collapsed": true,
      "link": {
        "type": "doc",
        "id": "development/index"
      },
      "items": [
        "development/layout",
        "development/console-app",
        "development/release",
        "development/i18n",
        "development/brand",
        "changelog",
        "license"
      ],
      "customProps": {
        "icon": "code-braces",
        "description": "Build, test and lint LiMDM from source."
      }
    }
  ],
};

export default sidebars;
