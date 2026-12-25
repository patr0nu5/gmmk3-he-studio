using System.Collections.Concurrent;
using System.Threading.Channels;

namespace Gmmk3HeStudio;

public sealed class EventBus
{
    private readonly ConcurrentDictionary<Guid, Channel<LiveEventDto>> _subscribers = new();
    private readonly ConcurrentQueue<LiveEventDto> _recentLogs = new();
    private const int MaxRecentLogs = 120;

    public (Guid Id, ChannelReader<LiveEventDto> Reader) Subscribe()
    {
        var id = Guid.NewGuid();
        var ch = Channel.CreateBounded<LiveEventDto>(new BoundedChannelOptions(128)
        {
            FullMode = BoundedChannelFullMode.DropOldest,
            SingleReader = true,
            SingleWriter = false
        });
        _subscribers[id] = ch;
        return (id, ch.Reader);
    }

    public event Action? AllSubscribersDisconnected;

    public int SubscriberCount => _subscribers.Count;

    public void Unsubscribe(Guid id)
    {
        if (_subscribers.TryRemove(id, out var ch))
        {
            ch.Writer.TryComplete();
            if (_subscribers.IsEmpty)
            {
                AllSubscribersDisconnected?.Invoke();
            }
        }
    }

    public IReadOnlyList<LiveEventDto> GetRecentLogs() => _recentLogs.ToArray();

    public void Publish(LiveEventDto evt)
    {
        if (evt.TimestampMs == 0)
        {
            evt.TimestampMs = DateTimeOffset.UtcNow.ToUnixTimeMilliseconds();
        }
        if (evt.Type == "log")
        {
            _recentLogs.Enqueue(evt);
            while (_recentLogs.Count > MaxRecentLogs && _recentLogs.TryDequeue(out _)) { }
        }
        foreach (var kvp in _subscribers)
        {
            kvp.Value.Writer.TryWrite(evt);
        }
    }

    public void Log(string message) => Publish(new LiveEventDto { Type = "log", Message = message });

    public void Progress(int current, int total, string message) => Publish(new LiveEventDto
    {
        Type = "progress",
        ProgressCurrent = current,
        ProgressTotal = total,
        Message = message
    });
}
