---
title: Boot process
category: system
tags: [boot, uefi, grub, systemd, initramfs]
---
# The Linux Boot Process

Knowing the boot chain is essential for troubleshooting a machine that will not
start. On modern UEFI systems the order is:

1. **Firmware (UEFI/BIOS)** runs POST, selects a boot entry, and loads the EFI bootloader.
2. **Bootloader (GRUB 2 or systemd-boot)** loads the kernel and initramfs.
3. **Kernel** initialises hardware, mounts the initramfs, and starts `/sbin/init`.
4. **initramfs** loads storage and filesystem drivers needed to mount the real root.
5. **systemd (PID 1)** starts units and reaches a target such as `multi-user.target` or `graphical.target`.
6. **Login service** presents a console or display-manager prompt.

## GRUB Recovery Outline

If GRUB is broken, boot a live USB and repair the installed system:

```bash
lsblk
mount /dev/sda2 /mnt
mount /dev/sda1 /mnt/boot/efi
for d in dev proc sys; do mount --bind /$d /mnt/$d; done
chroot /mnt
grub-install --target=x86_64-efi --efi-directory=/boot/efi --bootloader-id=debian
update-grub
exit
umount -R /mnt
reboot
```

For systemd-boot the equivalent is `bootctl install` and an entry under
`/boot/loader/entries/`.

## Logs to Check

```bash
journalctl -b -p err
journalctl -xe
dmesg | less
cat /var/log/syslog
```

## Exam Note

Be able to list the six stages in order and explain why initramfs exists: the kernel
cannot mount the real root until the drivers stored inside the initramfs are loaded.
