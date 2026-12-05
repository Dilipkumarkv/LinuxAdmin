---
title: Virtualization
category: system
tags: [virtualization, vm, hypervisor, kvm]
---
# Virtualization

Virtualization runs one or more guest operating systems on a physical host.
A **hypervisor** allocates virtual CPUs, memory, disks, and network interfaces
to each guest.

## Types

| Type | Description | Examples |
|------|-------------|----------|
| Type 1 (bare metal) | Hypervisor runs directly on hardware | KVM, Xen, VMware ESXi, Hyper-V |
| Type 2 (hosted) | Hypervisor runs as an application on a host OS | VirtualBox, VMware Workstation |
| Container | Shares the host kernel, isolates processes | Docker, Podman, LXC |

## Hosting vs Containers

VMs provide a full kernel and stronger isolation but cost more memory and CPU.
Containers start quickly and share the host kernel, so they are lighter but less
isolated.

## Typical VM Lab Settings

| Resource | Small lab value |
|----------|-----------------|
| vCPU | 2 |
| RAM | 4 GB |
| Disk | 40 GB, dynamically allocated |
| Network | NAT for internet, bridged for LAN access |
| ISO | Debian netinst, Ubuntu Server, or Rocky Linux |

## Linux Host Commands

```bash
kvm-ok                       # check hardware virtualization support
virsh list --all             # list libvirt VMs
virt-install --name lab ...  # create a VM
```

## Exam Note

Virtualization abstracts hardware; containers abstract the operating-system
user space. A VM can run a different kernel from the host, a container cannot.
